import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDown, Download, FileCode, FileJson, FileText } from "lucide-react";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import {
  EXPORT_FORMAT_OPTIONS,
  type ExportFormat,
} from "@/utils/export-requirements";

interface ExportDropdownProps {
  onSelectFormat: (format: ExportFormat) => void;
  disabled?: boolean;
  label?: string;
}

const FORMAT_ICONS: Record<ExportFormat, typeof FileText> = {
  md: FileText,
  xml: FileCode,
  txt: FileText,
  json: FileJson,
};

export function ExportDropdown({
  onSelectFormat,
  disabled = false,
  label = "Export",
}: ExportDropdownProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-9 gap-1.5 px-3",
        )}
      >
        <Download className="size-4" />
        <span className="hidden sm:inline">{label}</span>
        <ChevronDown className="size-3.5 opacity-70" />
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          side="bottom"
          align="end"
          sideOffset={6}
          className="isolate z-50"
        >
          <MenuPrimitive.Popup
            data-slot="export-dropdown-menu"
            className="z-50 min-w-44 origin-(--transform-origin) rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-md outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            {EXPORT_FORMAT_OPTIONS.map((option) => {
              const Icon = FORMAT_ICONS[option.format];
              return (
                <MenuPrimitive.Item
                  key={option.format}
                  onClick={() => onSelectFormat(option.format)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none select-none transition-colors hover:bg-primary/15 focus:bg-primary/15 data-highlighted:bg-primary/15"
                >
                  <Icon className="size-4 text-muted-foreground" />
                  <span>{option.label}</span>
                </MenuPrimitive.Item>
              );
            })}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
