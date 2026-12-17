'use client';

import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { Title } from '@workspace/ui/components/typography/title';
import {
  kindTitle,
  POST_SORTS,
  parsePostSort,
  type PostSort,
} from '../posts-query';

type SelectOption = {
  label: string;
  value: string | null;
};

export function PostsHeader({
  kinds,
  kind,
  sort,
}: {
  kinds: string[];
  kind: string | null;
  sort: PostSort;
}) {
  const router = useRouter();
  const kindItems: SelectOption[] = [
    { label: 'All', value: null },
    ...kinds.map((item) => ({ label: kindTitle(item), value: item })),
  ];
  const sortItems: SelectOption[] = POST_SORTS.map((item) => ({
    label: item.label,
    value: item.value,
  }));

  function visit(next: { kind: string | null; sort: PostSort }) {
    const params = new URLSearchParams();

    if (next.kind) {
      params.set('kind', next.kind);
    }

    if (next.sort !== 'newest') {
      params.set('sort', next.sort);
    }

    const query = params.toString();
    router.push(query ? `/posts?${query}` : '/posts', { scroll: false });
  }

  return (
    <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between xl:mb-12">
      <Title>Projects, Articles & More</Title>
      <div className="flex flex-wrap items-end gap-3">
        <ListingSelect
          id="posts-kind"
          label="Kind"
          items={kindItems}
          value={kind}
          onValueChange={(value) => visit({ kind: value, sort })}
        />
        <ListingSelect
          id="posts-sort"
          label="Sort"
          items={sortItems}
          value={sort}
          onValueChange={(value) => visit({ kind, sort: parsePostSort(value) })}
        />
      </div>
    </header>
  );
}

function ListingSelect({
  id,
  label,
  items,
  value,
  onValueChange,
}: {
  id: string;
  label: string;
  items: SelectOption[];
  value: string | null;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-muted-foreground text-sm">
        {label}
      </label>
      <Select items={items} value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.label} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
