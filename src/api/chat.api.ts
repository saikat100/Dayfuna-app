import { request, requestPage } from './client';
import type { Chat, ChatMessage, PageParams, Paginated } from '../types';

/** Guest inbox (`GET /chats/my`). */
export const getMyChats = async (): Promise<Chat[]> => (await request<Chat[]>({ method: 'GET', url: '/chats/my' })) ?? [];

/** Host inbox (`GET /chats/agency`). */
export const getAgencyChats = async (): Promise<Chat[]> =>
  (await request<Chat[]>({ method: 'GET', url: '/chats/agency' })) ?? [];

/** Opens (or returns) the one chat attached to a booking. */
export const getOrCreateChat = (bookingId: number) =>
  request<Chat>({ method: 'POST', url: `/chats/booking/${bookingId}` });

export const getChatMessages = (chatId: number, params: PageParams = {}): Promise<Paginated<ChatMessage>> =>
  requestPage<ChatMessage>({ method: 'GET', url: `/chats/${chatId}/messages`, params });

export const sendChatMessage = (chatId: number, content: string) =>
  request<ChatMessage>({ method: 'POST', url: `/chats/${chatId}/messages`, data: { content } });

export const markChatRead = (chatId: number) => request<unknown>({ method: 'PATCH', url: `/chats/${chatId}/read` });
