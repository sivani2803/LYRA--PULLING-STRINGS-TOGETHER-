import { Card } from '@/components/ui/card';

export function MapLegend() {
  const items = [
    { label: 'Critical Aid Need', color: 'bg-lyra-critical' },
    { label: 'High / Active Need', color: 'bg-lyra-amber' },
    { label: 'Partner Supply Hub', color: 'bg-lyra-emerald' },
    { label: 'Dispatch / Service Sector', color: 'bg-[#236B8E]' },
  ];

  return (
    <Card className="flex flex-wrap items-center gap-x-5 gap-y-2 border-border bg-card/95 px-4 py-2.5 text-xs">
      <span className="font-semibold text-foreground">Map Legend:</span>
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-muted-foreground">
          <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} aria-hidden="true" />
          <span>{item.label}</span>
        </div>
      ))}
      <span className="ml-auto text-[11px] text-muted-foreground">
        Demonstration dataset coordinates — illustrative only
      </span>
    </Card>
  );
}
