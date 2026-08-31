'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';
import { REQUEST_STATUS, REQUEST_STATUS_LABELS } from '@/lib/constants/request-status';
import { PRIORITIES, PRIORITY_LABELS } from '@/lib/constants/priorities';

interface RequestFiltersProps {
  search: string;
  setSearch: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  priority: string;
  setPriority: (value: string) => void;
}

export function RequestFilters({
  search,
  setSearch,
  status,
  setStatus,
  priority,
  setPriority,
}: RequestFiltersProps) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <div className="relative">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="بحث..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pr-9 w-full md:w-64"
        />
      </div>
      <Select value={status} onValueChange={setStatus}>
        <SelectTrigger className="w-full md:w-40">
          <SelectValue placeholder="الحالة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">الكل</SelectItem>
          {Object.values(REQUEST_STATUS).map((s) => (
            <SelectItem key={s} value={s}>
              {REQUEST_STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={priority} onValueChange={setPriority}>
        <SelectTrigger className="w-full md:w-40">
          <SelectValue placeholder="الأولوية" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">الكل</SelectItem>
          {Object.values(PRIORITIES).map((p) => (
            <SelectItem key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}