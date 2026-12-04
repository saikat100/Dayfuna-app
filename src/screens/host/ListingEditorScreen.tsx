import type { Edge } from 'react-native-safe-area-context';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarDays } from 'lucide-react-native';
import { categoryApi, serviceApi } from '../../api';
import { errorMessage, toApiError } from '../../api/client';
import { FormSection } from '../../components/host/FormSection';
import { PhotoManager } from '../../components/host/PhotoManager';
import { Button, Chip, ErrorState, Input, ListRow, Screen, Skeleton, StickyFooterBar, Text, TextArea, useToast, Card } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { AMENITIES } from '../../lib/amenities';
import {
  EMPTY_LISTING,
  fieldErrors,
  formToInput,
  isDirty,
  resolvePropertyType,
  serviceToForm,
  type ListingFormValues,
} from '../../lib/listingForm';
import { CANCELLATION_LABEL, CANCELLATION_TEXT, isStay, PROPERTY_TYPE_LABEL } from '../../lib/stay';
import type { RootStackParamList, RootStackScreenProps } from '../../navigation/types';
import type { CancellationPolicy, Service, ServiceCategory } from '../../types';

type Errors = Partial<Record<keyof ListingFormValues, string>>;

const POLICIES: CancellationPolicy[] = ['FLEXIBLE', 'MODERATE', 'STRICT'];

interface Loaded {
  categories: ServiceCategory[];
  service: Service | null;
}

const STACK_EDGES: Edge[] = ['left', 'right', 'bottom'];

/** Create or edit a listing: sectioned, keyboard-safe, validated like the backend, with draft protection. */
export function ListingEditorScreen({ route }: RootStackScreenProps<'ListingEditor'>) {
  const rawId = route.params?.serviceId;
  const serviceId = rawId === undefined ? undefined : Number(rawId);
  const editing = serviceId !== undefined;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const toast = useToast();

  const { data, loading, error, refetch } = useApi<Loaded>(async () => {
    const [categories, service] = await Promise.all([categoryApi.getCategories(), editing ? serviceApi.getServiceById(serviceId as number) : Promise.resolve(null)]);
    return { categories: categories.filter(c => c.isActive !== false), service };
  }, [serviceId]);

  const [values, setValues] = useState<ListingFormValues>(EMPTY_LISTING);
  const [initial, setInitial] = useState<ListingFormValues>(EMPTY_LISTING);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const saved = useRef(false);

  useEffect(() => {
    if (!data) return;
    const start = data.service ? serviceToForm(data.service) : EMPTY_LISTING;
    setValues(start);
    setInitial(start);
  }, [data]);

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit listing' : 'New listing' });
  }, [navigation, editing]);

  const dirty = isDirty(values, initial);

  // Draft protection: back button, swipe and header back all ask first.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', e => {
        if (saved.current || !dirty) return;
        e.preventDefault();
        Alert.alert('Discard your changes?', 'What you entered on this listing has not been saved.', [
          { text: 'Keep editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
        ]);
      }),
    [navigation, dirty],
  );

  const set = useCallback(
    <K extends keyof ListingFormValues>(key: K, v: ListingFormValues[K]) => {
      setValues(prev => {
        const next = { ...prev, [key]: v };
        if (submitted) setErrors(fieldErrors(next));
        return next;
      });
    },
    [submitted],
  );

  const categories = useMemo(() => data?.categories ?? [], [data]);
  const propertyType = resolvePropertyType(values.categoryId, categories, data?.service?.propertyType);
  const stay = isStay({ propertyType });
  const isPackage = propertyType === 'TRAVEL_PACKAGE';

  const toggleAmenity = (key: string) =>
    set('amenities', values.amenities.includes(key) ? values.amenities.filter(a => a !== key) : [...values.amenities, key]);

  const save = async () => {
    setSubmitted(true);
    setBanner(null);
    let errs = fieldErrors(values);
    if (!stay) {
      // Stay-only fields are not sent for travel packages: ignore their errors.
      const stayOnly: Array<keyof ListingFormValues> = ['bedrooms', 'beds', 'bathrooms', 'checkInTime', 'checkOutTime', 'minNights', 'maxNights', 'cleaningFee', 'houseRules'];
      stayOnly.forEach(k => delete errs[k]);
    }
    setErrors(errs);
    const count = Object.keys(errs).length;
    if (count > 0) {
      setBanner(`Fix ${count === 1 ? '1 field' : `${count} fields`} marked in red, then save again.`);
      return;
    }
    setSaving(true);
    try {
      const input = formToInput(values, propertyType, editing);
      if (editing) await serviceApi.updateService(serviceId as number, input);
      else await serviceApi.createService(input);
      saved.current = true;
      toast.success(editing ? 'Listing saved.' : 'Listing created. Guests can book it now.');
      navigation.goBack();
    } catch (e) {
      const api = toApiError(e);
      if (api.fieldErrors.length) {
        const map: Errors = {};
        api.fieldErrors.forEach(f => {
          map[f.field as keyof ListingFormValues] = f.message;
        });
        setErrors(prev => ({ ...prev, ...map }));
      }
      setBanner(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen scroll edges={STACK_EDGES} topPadding={12}>
        <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Loading listing">
          <Skeleton height={220} radius={16} />
          <Skeleton height={180} radius={16} />
          <Skeleton height={180} radius={16} />
        </View>
      </Screen>
    );
  }
  if (error || !data) {
    return (
      <Screen edges={STACK_EDGES}>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const footer = (
    <StickyFooterBar>
      <View style={{ gap: 8 }}>
        {banner ? (
          <Text variant="bodySmall" color="danger" accessibilityLiveRegion="polite" accessibilityRole="alert">
            {banner}
          </Text>
        ) : null}
        <Button title={editing ? 'Save changes' : 'Create listing'} fullWidth loading={saving} disabled={editing && !dirty} onPress={save} />
      </View>
    </StickyFooterBar>
  );

  return (
    <Screen scroll edges={STACK_EDGES} topPadding={8} footer={footer} contentContainerStyle={{ paddingBottom: 24 }} scrollProps={{ keyboardShouldPersistTaps: 'handled' }}>
      <View style={{ gap: 16 }}>
        {editing && data.service && isStay(data.service) ? (
          <Card padding={0} variant="outlined">
            <ListRow
              title="Manage availability"
              subtitle="Block dates and see guest bookings"
              icon={CalendarDays}
              onPress={() => navigation.navigate('Availability', { serviceId: serviceId as number, title: data.service?.title })}
            />
          </Card>
        ) : null}

        <FormSection title="About the listing">
          <Input label="Title" value={values.title} onChangeText={t => set('title', t)} error={errors.title} placeholder="Cosy 2-bedroom flat in Gulshan" maxLength={250} />
          <View style={{ gap: 8 }}>
            <Text variant="label" color={errors.categoryId ? 'danger' : 'text'}>
              Category
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {categories.map(c => (
                <Chip key={c.id} label={c.name} selected={values.categoryId === c.id} onPress={() => set('categoryId', c.id)} />
              ))}
            </View>
            {errors.categoryId ? (
              <Text variant="caption" color="danger">
                {errors.categoryId}
              </Text>
            ) : propertyType ? (
              <Text variant="caption" color="textMuted">
                Listed as: {PROPERTY_TYPE_LABEL[propertyType]}
              </Text>
            ) : null}
          </View>
          <TextArea
            label="Description"
            value={values.description}
            onChangeText={t => set('description', t)}
            error={errors.description}
            hint="Plain words work best: what guests get, where it is, who it suits."
            minHeight={140}
          />
        </FormSection>

        <FormSection title="Photos" hint="Photos upload as you add them. The first one is the cover.">
          <PhotoManager photos={values.photos} onChange={p => set('photos', p)} error={errors.photos} />
        </FormSection>

        <FormSection title="Location">
          <Input label="Address" value={values.address} onChangeText={t => set('address', t)} error={errors.address} placeholder="House 12, Road 5" />
          <Input label="Area" value={values.area} onChangeText={t => set('area', t)} error={errors.area} placeholder="Mohammadpur" />
          <Input label="City" value={values.city} onChangeText={t => set('city', t)} error={errors.city} placeholder="Dhaka" />
        </FormSection>

        <FormSection title={stay ? 'Space and capacity' : 'Group size'}>
          <Input label="Guests (maximum)" value={values.maxGuests} onChangeText={t => set('maxGuests', t.replace(/\D/g, ''))} error={errors.maxGuests} keyboardType="number-pad" />
          {stay ? (
            <>
              <Input label="Bedrooms" value={values.bedrooms} onChangeText={t => set('bedrooms', t.replace(/\D/g, ''))} error={errors.bedrooms} keyboardType="number-pad" />
              <Input label="Beds" value={values.beds} onChangeText={t => set('beds', t.replace(/\D/g, ''))} error={errors.beds} keyboardType="number-pad" />
              <Input label="Bathrooms" value={values.bathrooms} onChangeText={t => set('bathrooms', t.replace(/\D/g, ''))} error={errors.bathrooms} keyboardType="number-pad" />
            </>
          ) : null}
        </FormSection>

        {stay ? (
          <FormSection title="Amenities" hint="Guests can filter by these.">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {AMENITIES.map(a => (
                <Chip key={a.key} label={a.label} icon={a.Icon} selected={values.amenities.includes(a.key)} onPress={() => toggleAmenity(a.key)} />
              ))}
            </View>
          </FormSection>
        ) : null}

        <FormSection title="Pricing">
          {isPackage ? (
            <View style={{ gap: 8 }}>
              <Text variant="label">Price is</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip label="Per person" selected={values.priceType !== 'FIXED'} onPress={() => set('priceType', 'PER_PERSON')} />
                <Chip label="Fixed for the trip" selected={values.priceType === 'FIXED'} onPress={() => set('priceType', 'FIXED')} />
              </View>
            </View>
          ) : null}
          <Input
            label={stay ? 'Price per night (BDT)' : 'Price (BDT)'}
            value={values.price}
            onChangeText={t => set('price', t.replace(/[^\d.]/g, ''))}
            error={errors.price}
            keyboardType="decimal-pad"
            placeholder="4500"
          />
          {stay ? <Input label="Cleaning fee (BDT)" value={values.cleaningFee} onChangeText={t => set('cleaningFee', t.replace(/[^\d.]/g, ''))} error={errors.cleaningFee} keyboardType="decimal-pad" hint="Added once per stay. Leave empty for none." /> : null}
        </FormSection>

        {stay ? (
          <FormSection title="Check-in and stay length">
            <Input label="Check-in time" value={values.checkInTime} onChangeText={t => set('checkInTime', t)} error={errors.checkInTime} placeholder="14:00" keyboardType="numbers-and-punctuation" hint="24-hour time" maxLength={5} />
            <Input label="Check-out time" value={values.checkOutTime} onChangeText={t => set('checkOutTime', t)} error={errors.checkOutTime} placeholder="12:00" keyboardType="numbers-and-punctuation" hint="24-hour time" maxLength={5} />
            <Input label="Minimum nights" value={values.minNights} onChangeText={t => set('minNights', t.replace(/\D/g, ''))} error={errors.minNights} keyboardType="number-pad" />
            <Input label="Maximum nights" value={values.maxNights} onChangeText={t => set('maxNights', t.replace(/\D/g, ''))} error={errors.maxNights} keyboardType="number-pad" hint="Leave empty for no limit." />
          </FormSection>
        ) : null}

        {propertyType ? (
          <FormSection title="Rules and cancellation">
            <View style={{ gap: 8 }}>
              <Text variant="label">Cancellation policy</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {POLICIES.map(p => (
                  <Chip key={p} label={CANCELLATION_LABEL[p]} selected={values.cancellationPolicy === p} onPress={() => set('cancellationPolicy', p)} />
                ))}
              </View>
              <Text variant="caption" color="textMuted">
                {CANCELLATION_TEXT[values.cancellationPolicy]}
              </Text>
            </View>
            {stay ? (
              <TextArea label="House rules" value={values.houseRules} onChangeText={t => set('houseRules', t)} error={errors.houseRules} hint="Quiet hours, smoking, pets, visitors." minHeight={110} />
            ) : null}
          </FormSection>
        ) : null}
      </View>
    </Screen>
  );
}
