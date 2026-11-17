"use client";

import { useState, useRef, ReactNode } from "react";
import { X, FileText, AlertCircle } from "lucide-react";
import { useUploadImage } from "@/client/api/mutations/campaign";
import { Button } from "@/client/components/ui/button";
import { useFormikContext } from "formik";
import { formatFileSize } from "@/client/utils/file-upload";

export type FileUploadProps = {
  name: string;
  accept?: string;
  disabled?: boolean;
  labelIcon?: ReactNode;
  icon?: ReactNode;
  buttonText?: string;
  label?: string | ReactNode;
  description?: string;
  subLabel?: ReactNode;
  previewMode?: "image" | "file";
  errorMessage?: string;
  hideErrors?: boolean;
  maxSizeKB?: number;
};

export function FileUpload({
  name,
  accept = "*/*",
  disabled = false,
  icon = <FileText className="h-5 w-5" />,
  labelIcon = <FileText className="h-5 w-5" />,
  buttonText = "Add File",
  label = "File",
  previewMode = "file",
  subLabel,
  description,
  errorMessage,
  hideErrors = false,
  maxSizeKB,
}: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setFieldValue, getFieldMeta } = useFormikContext();
  const fieldMeta = getFieldMeta<string>(name);
  const { value: fileUrl } = fieldMeta;

  // Determine if we should show Formik validation errors
  const showFormikError = !hideErrors && fieldMeta.touched && fieldMeta.error;
  const displayError = errorMessage || fieldMeta.error || error;
  const hasError = showFormikError || error !== null;

  const { mutateAsync: uploadImage, isPending: isUploading } = useUploadImage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      if (maxSizeKB && file.size > maxSizeKB * 1024) {
        const actualSize = formatFileSize(file.size / 1024);
        const limitSize = formatFileSize(maxSizeKB, false);
        setError(
          `Your file is ${actualSize}, but the maximum allowed size is ${limitSize}. Please choose a smaller file.`,
        );
        if (inputRef.current) {
          inputRef.current.value = "";
        }
        setFile(null);
        return;
      }

      if (accept !== "*/*") {
        const acceptedTypes = accept.split(",").map((type) => type.trim());
        const fileType = file.type;
        const isValidType = acceptedTypes.some((type) => {
          if (type.endsWith("/*")) {
            const mainType = type.split("/")[0];
            return fileType.startsWith(`${mainType}/`);
          }
          return type === fileType;
        });

        if (!isValidType) {
          let errorMessage = "Invalid file type. Please select ";
          if (accept.includes("image/*")) {
            errorMessage += "an image file";
          } else if (accept === "application/pdf") {
            errorMessage += "a PDF file";
          } else {
            errorMessage += "a valid file";
          }
          setError(errorMessage);
          if (inputRef.current) {
            inputRef.current.value = "";
          }
          setFile(null);
          return;
        }
      }

      setFile(file);
      setError(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFieldValue(name, "");
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleUploadClick = async () => {
    if (!file) {
      setError("Missing file");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await uploadImage({
        file,
      });

      const newUrl = data.url;
      setFieldValue(name, newUrl);
      setFile(null);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Upload failed";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getFileNameFromUrl = (url: string) => {
    try {
      const parts = decodeURIComponent(url).split("/");
      return parts[parts.length - 1];
    } catch {
      return url;
    }
  };

  return (
    <div
      className={`rounded-xl border border-dashed ${hasError ? "border-red-500/60" : "border-zinc-700/60"} bg-zinc-800/20 p-5 backdrop-blur-sm transition-colors duration-200 hover:bg-zinc-800/30`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center text-sm font-medium text-zinc-300">
          <span className={hasError ? "text-red-500" : "text-emerald-500"}>
            {labelIcon}
          </span>
          <span className="ml-2 text-sm">{label}</span>
        </h3>
        {fileUrl && (
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveFile}
              className="h-7 text-xs text-red-400 hover:bg-red-900/20 hover:text-red-300">
              <X className="mr-1 h-3.5 w-3.5" /> Remove
            </Button>
          </div>
        )}
      </div>

      {description && (
        <p className="mb-4 h-[3lh] text-sm text-zinc-400">{description}</p>
      )}

      <input type="hidden" name={name} value={fileUrl || ""} />

      {fileUrl ? (
        <div className="mb-3">
          <div
            className={`mb-2 rounded-lg ${hasError ? "border border-red-500/30" : ""} bg-zinc-800/70 p-3 shadow-inner shadow-black/20`}>
            {previewMode === "image" ? (
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded bg-black/50">
                <img
                  src={fileUrl}
                  alt="Preview"
                  className="max-h-[150px] rounded"
                />
              </div>
            ) : (
              <div className="flex items-center">
                <span
                  className={hasError ? "text-red-500" : "text-emerald-500"}>
                  {icon}
                </span>
                <div className="ml-2 flex-1 truncate">
                  <p className="text-sm text-white">
                    {getFileNameFromUrl(fileUrl)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {subLabel && (
            <div className="mt-3 text-xs text-gray-400">{subLabel}</div>
          )}
        </div>
      ) : (
        <div>
          <input
            type="file"
            ref={inputRef}
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
            disabled={disabled || isLoading}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`flex h-auto w-full items-center justify-center ${hasError ? "border-red-500/60" : "border-zinc-700/60"} bg-zinc-800/40 p-4 text-zinc-300 hover:bg-zinc-700/40 hover:text-white`}
            onClick={() => inputRef.current?.click()}
            disabled={disabled}>
            <div className="flex flex-col items-center py-2">
              <span
                className={`mb-2 ${hasError ? "text-red-500" : "text-emerald-500"}`}>
                {icon}
              </span>
              <span className="text-xs font-light">
                {file?.name || buttonText}
              </span>
            </div>
          </Button>

          {file && (
            <Button
              type="button"
              variant="default"
              size="sm"
              className="mt-3 w-full"
              onClick={handleUploadClick}
              disabled={disabled || isLoading || !file}>
              {isLoading || isUploading ? "Uploading..." : "Upload File"}
            </Button>
          )}

          {subLabel && (
            <div className="mt-3 text-xs text-gray-400">{subLabel}</div>
          )}

          {(error || showFormikError) && (
            <div className="mt-2 flex items-center rounded-md bg-red-900/30 p-2 text-xs text-red-300">
              <AlertCircle className="mr-1.5 h-3.5 w-3.5" />
              {displayError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
