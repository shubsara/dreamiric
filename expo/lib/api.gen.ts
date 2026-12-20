// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CreateDreamInput {
  dreamText: string;
}
export interface CreateDreamOutput {
  id: string;
  title: string;
  dreamText: string;
  emotionalTheme: string | null;
  imageUrl: string | null;
  interpretation: string | null;
  symbols: {
    name: string;
    meaning: string;
  }[];
  createdAt: string;
}
export function createDream(input: CreateDreamInput): Promise<CreateDreamOutput> {
  return api.post<CreateDreamOutput>(`/api/public/dreams`, input);
}

export interface DeleteAccountOutput {
  deleted: true | "__unknown__";
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface GetAccountOutput {
  isPro: boolean;
  plan: string | null;
  proUntil: string | null;
  dreamCount: number;
  freeLimit: number;
  managedByApple: boolean;
}
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/account`);
}

export interface GetDreamInput {
  id: string;
}
export interface GetDreamOutput {
  id: string;
  title: string;
  dreamText: string;
  emotionalTheme: string | null;
  imageUrl: string | null;
  interpretation: string | null;
  symbols: {
    name: string;
    meaning: string;
  }[];
  createdAt: string;
}
export function getDream(input: GetDreamInput): Promise<GetDreamOutput> {
  const { id, ...rest } = input;
  return api.get<GetDreamOutput>(`/api/public/dreams/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetProOfferOutput {
  plans: {
    plan: string;
    appleProductId: string;
  }[];
}
export function getProOffer(): Promise<GetProOfferOutput> {
  return api.get<GetProOfferOutput>(`/api/public/pro`);
}

export interface InterpretDreamInput {
  id: string;
}
export interface InterpretDreamOutput {
  id: string;
  title: string;
  dreamText: string;
  emotionalTheme: string | null;
  imageUrl: string | null;
  interpretation: string | null;
  symbols: {
    name: string;
    meaning: string;
  }[];
  createdAt: string;
}
export function interpretDream(input: InterpretDreamInput): Promise<InterpretDreamOutput> {
  const { id, ...rest } = input;
  return api.post<InterpretDreamOutput>(`/api/public/dreams/${encodeURIComponent(String(id))}/interpret`, rest);
}

export interface ListDreamMessagesInput {
  id: string;
}
export interface ListDreamMessagesOutput {
  messages: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    content: string;
    createdAt: string;
  }[];
}
export function listDreamMessages(input: ListDreamMessagesInput): Promise<ListDreamMessagesOutput> {
  const { id, ...rest } = input;
  return api.get<ListDreamMessagesOutput>(`/api/public/dreams/${encodeURIComponent(String(id))}/messages` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"messages":{"items":{"props":{"role":{"enum":["user","assistant"]}}}}}}) as ListDreamMessagesOutput);
}

export interface ListDreamsOutput {
  dreams: {
    id: string;
    title: string;
    excerpt: string;
    emotionalTheme: string | null;
    imageUrl: string | null;
    interpreted: boolean;
    createdAt: string;
  }[];
}
export function listDreams(): Promise<ListDreamsOutput> {
  return api.get<ListDreamsOutput>(`/api/public/dreams`);
}

export interface SendDreamMessageInput {
  id: string;
  message: string;
}
export interface SendDreamMessageOutput {
  question: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    content: string;
    createdAt: string;
  };
  reply: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    content: string;
    createdAt: string;
  };
}
export function sendDreamMessage(input: SendDreamMessageInput): Promise<SendDreamMessageOutput> {
  const { id, ...rest } = input;
  return api.post<SendDreamMessageOutput>(`/api/public/dreams/${encodeURIComponent(String(id))}/messages`, rest).then((data) => _knownEnums(data, {"props":{"question":{"props":{"role":{"enum":["user","assistant"]}}},"reply":{"props":{"role":{"enum":["user","assistant"]}}}}}) as SendDreamMessageOutput);
}

export interface SyncApplePurchasesInput {
  /**
   * @minItems 1
   * @maxItems 20
   */
  transactions: string[];
}
export interface SyncApplePurchasesOutput {
  accepted: number;
}
export function syncApplePurchases(input: SyncApplePurchasesInput): Promise<SyncApplePurchasesOutput> {
  return api.post<SyncApplePurchasesOutput>(`/api/public/pro`, input);
}
