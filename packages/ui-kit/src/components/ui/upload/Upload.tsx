import { File, Trash2, Upload as UploadIcon, X } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../button/Button";

export type UploadStatus = "ready" | "uploading" | "done" | "error";

export interface UploadFile {
  uid: string;
  name: string;
  status?: UploadStatus;
  url?: string;
  size?: number;
  type?: string;
  /** Original browser File when the item originated from local selection/drop. */
  file?: globalThis.File;
  /** Consumer-provided upload progress from 0 to 100. Upload never performs transport itself. */
  progress?: number;
  error?: React.ReactNode;
}

export type UploadRejectionReason = "accept" | "size" | "count" | "custom";

export interface UploadRejection {
  file: globalThis.File;
  reason: UploadRejectionReason;
  message: string;
}

export interface UploadProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "defaultValue" | "onChange"
  > {
  /** Controlled file list. */
  value?: UploadFile[];
  /** Initial file list used when the upload is uncontrolled. */
  defaultValue?: UploadFile[];
  /** Called when the file list changes. */
  onValueChange?: (value: UploadFile[]) => void;
  /** Called when a file is removed from the upload list. */
  onRemove?: (file: UploadFile) => void;
  /** Called when the user cancels or exits the current workflow. */
  onCancel?: (file: UploadFile) => void;
  /** Called with files rejected by validation or accept rules. */
  onReject?: (rejections: UploadRejection[]) => void;
  /** File-type accept expression forwarded to the upload input. */
  accept?: string;
  /** Allows multiple values or files to be selected when true. */
  multiple?: boolean;
  /** Disables interaction with the upload when true. */
  disabled?: boolean;
  /** Maximum number of files that may be retained in the upload list. */
  maxCount?: number;
  /** Maximum file size in bytes. */
  maxSize?: number;
  /** Return a message to reject a file, or null/undefined to accept it. */
  validateFile?: (file: globalThis.File) => string | null | undefined;
  /** Enables native file drag/drop. The default trigger becomes a dedicated drop zone. */
  dragAndDrop?: boolean;
  /** Content rendered inside the upload. */
  children?: React.ReactNode;
}

function matchesAccept(file: globalThis.File, accept?: string): boolean {
  if (!accept?.trim()) return true;
  return accept.split(",").some((rawRule) => {
    const rule = rawRule.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*"))
      return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
}

function uploadStatusLabel(
  status: UploadStatus,
  t: ReturnType<typeof useUiI18n>["t"],
) {
  switch (status) {
    case "ready":
      return t("upload.status.ready");
    case "uploading":
      return t("upload.status.uploading");
    case "done":
      return t("upload.status.done");
    case "error":
      return t("upload.status.error");
  }
}

function validatePositiveInteger(value: number | undefined, name: string) {
  if (value !== undefined && (!Number.isInteger(value) || value < 1)) {
    throw new RangeError(`Upload ${name} must be a positive integer.`);
  }
}

export const Upload = React.forwardRef<HTMLDivElement, UploadProps>(
  (forwardedProps, ref) => {
    const { t } = useUiI18n();
    const {
      className,
      value: valueProp,
      defaultValue = [],
      onValueChange,
      onRemove,
      onCancel,
      onReject,
      accept,
      multiple = false,
      disabled = false,
      maxCount,
      maxSize,
      validateFile,
      dragAndDrop = true,
      children,
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop,
      ...props
    } = forwardedProps;
    validatePositiveInteger(maxCount, "maxCount");
    if (maxSize !== undefined && (!Number.isFinite(maxSize) || maxSize <= 0)) {
      throw new RangeError(
        "Upload maxSize must be a positive number of bytes.",
      );
    }

    const [files = [], setFiles] = useControllableState<UploadFile[]>({
      value: valueProp,
      controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
      defaultValue,
      onChange: onValueChange,
    });
    const inputRef = React.useRef<HTMLInputElement>(null);
    const dragDepthRef = React.useRef(0);
    const [dragging, setDragging] = React.useState(false);

    React.useEffect(() => {
      if (!disabled && dragAndDrop) return;
      dragDepthRef.current = 0;
      setDragging(false);
    }, [disabled, dragAndDrop]);

    const selectFiles = React.useCallback(
      (incoming: globalThis.File[]) => {
        if (disabled || incoming.length === 0) return;
        const candidates = incoming;
        const accepted: UploadFile[] = [];
        const rejections: UploadRejection[] = [];
        const remaining = multiple
          ? maxCount === undefined
            ? Number.POSITIVE_INFINITY
            : Math.max(0, maxCount - files.length)
          : 1; // Single-file selection replaces the current item.

        for (const file of candidates) {
          if (!matchesAccept(file, accept)) {
            rejections.push({
              file,
              reason: "accept",
              message: t("upload.rejection.accept", { file: file.name }),
            });
            continue;
          }
          if (maxSize !== undefined && file.size > maxSize) {
            rejections.push({
              file,
              reason: "size",
              message: t("upload.rejection.size", { file: file.name }),
            });
            continue;
          }
          const customMessage = validateFile?.(file);
          if (customMessage) {
            rejections.push({ file, reason: "custom", message: customMessage });
            continue;
          }
          if (accepted.length >= remaining) {
            rejections.push({
              file,
              reason: "count",
              message: t("upload.rejection.count", { file: file.name }),
            });
            continue;
          }
          accepted.push({
            uid: createUploadFileId(file, accepted.length),
            name: file.name,
            size: file.size,
            type: file.type,
            status: "ready",
            file,
          });
        }

        if (accepted.length > 0) {
          setFiles(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
        }
        if (rejections.length > 0) onReject?.(rejections);
      },
      [
        accept,
        disabled,
        files,
        maxCount,
        maxSize,
        multiple,
        onReject,
        setFiles,
        t,
        validateFile,
      ],
    );

    const handleSelect = () => {
      if (!disabled) inputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      selectFiles(Array.from(event.target.files ?? []));
      event.target.value = "";
    };

    const handleRemove = (file: UploadFile) => {
      if (disabled) return;
      setFiles(files.filter((candidate) => candidate.uid !== file.uid));
      onRemove?.(file);
    };

    const defaultTrigger = dragAndDrop ? (
      <button type="button" className="pm-upload-dropzone" disabled={disabled}>
        <span className="pm-upload-dropzone-icon" aria-hidden="true">
          <UploadIcon />
        </span>
        <span className="pm-upload-dropzone-label">
          {t("upload.dropOrSelect")}
        </span>
        <span className="pm-upload-dropzone-hint">{t("upload.dropHint")}</span>
      </button>
    ) : (
      <ButtonPrimitive
        type="button"
        variant="outlined"
        leading={<UploadIcon />}
        disabled={disabled}
      >
        {t("upload.selectFiles")}
      </ButtonPrimitive>
    );
    const trigger = children ?? defaultTrigger;
    const nativeTag =
      React.isValidElement(trigger) && typeof trigger.type === "string"
        ? trigger.type
        : null;
    const isNativeAnchor = nativeTag === "a";
    const customSurface = React.isValidElement<{
      role?: string;
      tabIndex?: number;
      disabled?: boolean;
      "aria-disabled"?: boolean | "true" | "false";
    }>(trigger)
      ? trigger.props
      : undefined;
    const triggerDisabled =
      disabled ||
      customSurface?.disabled === true ||
      customSurface?.["aria-disabled"] === true ||
      customSurface?.["aria-disabled"] === "true";
    // Composite non-interactive surfaces opt in through the native button
    // role and tabIndex. Do not pass a manufactured disabled prop to a div.
    const isCustomNonInteractive =
      nativeTag === null &&
      customSurface?.role === "button" &&
      customSurface.tabIndex !== undefined;
    const isNonInteractive =
      isCustomNonInteractive ||
      (nativeTag !== null &&
        !["button", "a", "input", "select", "textarea"].includes(nativeTag));
    const supportsDisabledProp =
      nativeTag === null
        ? !isCustomNonInteractive
        : ["button", "input", "select", "textarea"].includes(nativeTag);

    const interactiveTrigger =
      React.isValidElement<{
        onClick?: React.MouseEventHandler<HTMLElement>;
        onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
        disabled?: boolean;
        role?: string;
        tabIndex?: number;
        "aria-disabled"?: boolean;
      }>(trigger) && trigger.type !== React.Fragment ? (
        React.cloneElement(trigger, {
          disabled: supportsDisabledProp
            ? triggerDisabled
            : trigger.props.disabled,
          "aria-disabled": triggerDisabled || undefined,
          role: isNonInteractive ? "button" : trigger.props.role,
          tabIndex:
            triggerDisabled && (isNonInteractive || isNativeAnchor)
              ? -1
              : isNonInteractive
                ? (trigger.props.tabIndex ?? 0)
                : trigger.props.tabIndex,
          onClick: (event) => {
            if (triggerDisabled) {
              event.preventDefault();
              event.stopPropagation();
              return;
            }
            trigger.props.onClick?.(event);
            if (!event.defaultPrevented) {
              if (isNativeAnchor) event.preventDefault();
              handleSelect();
            }
          },
          onKeyDown: (event) => {
            if (triggerDisabled) {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
              }
              return;
            }
            trigger.props.onKeyDown?.(event);
            if (
              isNonInteractive &&
              !event.currentTarget.matches(
                "button, a, input, select, textarea",
              ) &&
              !event.defaultPrevented &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              handleSelect();
            }
          },
        })
      ) : (
        <ButtonPrimitive
          type="button"
          variant="outlined"
          onClick={handleSelect}
          disabled={disabled}
        >
          {trigger}
        </ButtonPrimitive>
      );

    return (
      <div
        ref={ref}
        className={cn("pm-upload", className)}
        data-disabled={disabled || undefined}
        data-dragging={dragging || undefined}
        aria-disabled={disabled || undefined}
        onDragEnter={(event) => {
          onDragEnter?.(event);
          const hasFiles = event.dataTransfer?.types.includes("Files");
          if (!disabled && dragAndDrop && hasFiles && !event.defaultPrevented) {
            event.preventDefault();
            dragDepthRef.current += 1;
            setDragging(true);
          }
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          if (!dragAndDrop || event.defaultPrevented) return;
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setDragging(false);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          const hasFiles = event.dataTransfer?.types.includes("Files");
          if (dragAndDrop && hasFiles && !event.defaultPrevented) {
            event.preventDefault();
            if (!disabled && event.dataTransfer)
              event.dataTransfer.dropEffect = "copy";
          }
        }}
        onDrop={(event) => {
          onDrop?.(event);
          dragDepthRef.current = 0;
          setDragging(false);
          const droppedFiles = Array.from(event.dataTransfer?.files ?? []);
          if (
            dragAndDrop &&
            droppedFiles.length > 0 &&
            !event.defaultPrevented
          ) {
            event.preventDefault();
            if (!disabled) selectFiles(droppedFiles);
          }
        }}
        {...props}
      >
        <input
          type="file"
          ref={inputRef}
          className="pm-upload-native-input"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
        />
        <div className="pm-upload-select">{interactiveTrigger}</div>
        {files.length > 0 ? (
          <div className="pm-upload-list" aria-live="polite">
            {files.map((file) => (
              <div
                key={file.uid}
                className="pm-upload-list-item"
                data-status={file.status}
              >
                <File className="pm-upload-file-icon" aria-hidden="true" />
                <div className="pm-upload-list-item-content">
                  <div className="pm-upload-list-item-heading">
                    <span
                      className="pm-upload-list-item-name"
                      title={file.name}
                    >
                      {file.name}
                    </span>
                    {file.status ? (
                      <span
                        className="pm-upload-status"
                        data-status={file.status}
                      >
                        {uploadStatusLabel(file.status, t)}
                      </span>
                    ) : null}
                  </div>
                  {file.status === "uploading" &&
                  file.progress !== undefined ? (
                    <progress
                      className="pm-upload-progress"
                      value={Math.min(100, Math.max(0, file.progress))}
                      max={100}
                      aria-label={t("upload.progress", { file: file.name })}
                    />
                  ) : null}
                  {file.error ? (
                    <div className="pm-upload-error" role="alert">
                      {file.error}
                    </div>
                  ) : null}
                </div>
                <div className="pm-upload-list-item-actions">
                  {file.status === "uploading" && onCancel ? (
                    <ButtonPrimitive
                      type="button"
                      variant="text"
                      size="sm"
                      onClick={() => onCancel(file)}
                      disabled={disabled}
                      aria-label={t("upload.cancel", { file: file.name })}
                      leading={<X />}
                    />
                  ) : null}
                  <ButtonPrimitive
                    type="button"
                    variant="text"
                    color="destructive"
                    size="sm"
                    onClick={() => handleRemove(file)}
                    disabled={disabled}
                    aria-label={t("upload.remove", { file: file.name })}
                    leading={<Trash2 />}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
);

Upload.displayName = "Upload";

function createUploadFileId(file: globalThis.File, index: number): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `${file.name}-${file.size}-${file.lastModified}-${index}-${Date.now()}`;
}
