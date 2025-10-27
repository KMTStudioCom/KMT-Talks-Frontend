// Re-export shared utilities
export { useAuthenticatedFetch } from "./shared/auth";
export { API_HOST } from "./shared/constants";

// Re-export all types
export * from "./shared/types";

// Re-export all API hooks by category
export * from "./course";
export * from "./group";
export * from "./user";
export * from "./contribution";
export * from "./coin";
export * from "./coupon";
export * from "./content";
export * from "./stats";
export * from "./auth";
export * from "./misc";