import React from 'react';
import { FlatList, View } from 'react-native';

const Separator = () => <View style={{ width: 12 }} />;

/** Horizontal scrolling row with the screen gutter as leading/trailing space. */
export function Rail<T>({
  data,
  render,
  gutter,
  keyOf,
}: {
  data: T[];
  render: (item: T, index: number) => React.ReactElement;
  gutter: number;
  keyOf: (item: T) => string;
}) {
  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={keyOf}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: gutter, paddingVertical: 4 }}
      ItemSeparatorComponent={Separator}
      renderItem={({ item, index }) => render(item, index)}
    />
  );
}
