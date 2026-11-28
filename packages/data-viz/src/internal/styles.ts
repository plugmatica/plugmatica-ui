/**
 * Shared Data Viz stylesheet bootstrap.
 *
 * Keep the CSS side effect behind one internal module so both the package root
 * and source-level component imports used by the documentation/demo tooling
 * resolve the exact same stylesheet. Importing this module multiple times is
 * safe; ESM module evaluation and bundler CSS deduplication keep it singleton.
 */
import "../styles.css";
