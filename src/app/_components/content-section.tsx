import { LucideIcon, RotateCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ContentSectionProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  onReset?: () => void;
  onSubmit?: () => void;
  value?: string;
  onValueChange?: (value: string) => void;
  isLoading?: boolean;
  error?: string | null;
  children?: React.ReactNode;
}

export function ContentSection({
  icon: Icon,
  title,
  description,
  placeholder,
  buttonLabel = "Generate",
  onReset,
  onSubmit,
  value,
  onValueChange,
  isLoading,
  error,
  children,
}: ContentSectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-6">
          <div className="flex gap-2 items-center">
            <Icon className="h-6 w-6 text-black" />
            <h1 className="text-xl text-black font-semibold leading-7">
              {title}
            </h1>
          </div>
          <Button
            variant="outline"
            className="w-12 h-12 rounded-md border py-2 px-4 flex gap-2 opacity-50"
            onClick={onReset}
          >
            <RotateCw />
          </Button>
        </div>
        <p className="text-[14px] font-regular leading-7 tracking-normal text-[#71717A]">
          {description}
        </p>
      </div>
      {children !== undefined ? children : (
        <>
          <Textarea
            className="w-full h-60"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onValueChange?.(e.target.value)}
          />
          <Button
            className="text-[14px] text-white rounded-md px-4 py-2 flex gap-2 w-fit h-fit self-end"
            onClick={onSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={16} />
                Generating...
              </>
            ) : (
              buttonLabel
            )}
          </Button>
        </>
      )}
      {error ? (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </p>
      ) : null}
    </div>
  );
}
