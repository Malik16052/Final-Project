import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface FilterOption {
  id: string;
  label: string;
}

interface SidebarFilterProps {
  title: string;
  options: FilterOption[];
  selectedOptions: string[];
  onOptionChange: (optionId: string, checked: boolean) => void;
  onClearAll?: () => void;
}

export const SidebarFilter = ({
  title,
  options,
  selectedOptions,
  onOptionChange,
  onClearAll,
}: SidebarFilterProps) => {
  const hasSelectedOptions = selectedOptions.length > 0;

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-heading font-semibold text-foreground mb-4">Filtrlər</h3>
      
      <div className="space-y-4">
        <div>
          <h4 className="font-medium text-foreground mb-3">{title}</h4>
          <div className="space-y-3">
            {options.map((option) => (
              <div key={option.id} className="flex items-center gap-3">
                <Checkbox
                  id={option.id}
                  checked={selectedOptions.includes(option.id)}
                  onCheckedChange={(checked) => 
                    onOptionChange(option.id, checked as boolean)
                  }
                />
                <Label 
                  htmlFor={option.id}
                  className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {onClearAll && (
          <Button 
            variant="ghost" 
            className="w-full text-muted-foreground hover:text-foreground"
            onClick={onClearAll}
            disabled={!hasSelectedOptions}
          >
            Filtrləri Təmizlə
          </Button>
        )}
      </div>
    </div>
  );
};
