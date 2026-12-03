import "server-only";
import { contactConfig } from "./contact-config";
export const getContactConfig = () => contactConfig(process.env as Record<string, unknown>);
