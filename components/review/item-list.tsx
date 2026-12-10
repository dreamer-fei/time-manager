"use client";

import { Plus, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";

/**
 * 可添加/删除多条文本的列表，用于「今日高光」「明日改进」这类逐条列举的内容。
 */
export function ItemList({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const { t } = useI18n();

  function updateItem(index: number, value: string) {
    const next = [...items];
    next[index] = value;
    onChange(next);
  }

  function addItem() {
    onChange([...items, ""]);
  }

  function removeItem(index: number) {
    const next = items.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : [""]);
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, index) => (
        <div key={index} className="relative">
          <Textarea
            value={item}
            onChange={(e) => updateItem(index, e.target.value)}
            placeholder={placeholder}
            rows={3}
            className="pr-9"
          />
          <button
            type="button"
            onClick={() => removeItem(index)}
            className="absolute right-2 top-2 rounded p-0.5 text-muted-foreground transition-colors hover:text-destructive"
            aria-label={t("review.removeItem")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="flex items-center gap-1 self-start text-sm font-medium text-primary transition-colors hover:text-primary/80"
      >
        <Plus className="h-4 w-4" />
        {t("review.addItem")}
      </button>
    </div>
  );
}
