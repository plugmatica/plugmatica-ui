/**
 * Canonical extension kind, surface, and operation-phase constants generated from the shared wire protocol.
 * @category Extension contracts
 */
export {
  EXTENSION_KINDS,
  EXTENSION_SURFACES,
  OPERATION_EXTENSION_PHASES,
} from "../generated/protocol";

import {
  EXTENSION_KINDS,
  EXTENSION_SURFACES,
  OPERATION_EXTENSION_PHASES,
} from "../generated/protocol";

/**
 * Supported extension contribution kinds from the public protocol.
 * @category Extension contracts
 */
export type ExtensionKind = (typeof EXTENSION_KINDS)[number];
/**
 * Supported extension surface families from the public protocol.
 * @category Extension contracts
 */
export type ExtensionSurface = (typeof EXTENSION_SURFACES)[number];
/**
 * Execution phases supported by operation-hook extensions.
 * @category Extension contracts
 */
export type OperationExtensionPhase =
  (typeof OPERATION_EXTENSION_PHASES)[number];

/**
 * Failure-handling policies available to extension execution.
 * @category Extension contracts
 */
export type ExtensionFailurePolicy = "isolate" | "abort" | "disable_extension";
