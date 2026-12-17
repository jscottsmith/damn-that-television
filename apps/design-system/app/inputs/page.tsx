'use client';

import { Button } from '@workspace/ui/components/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { AppContent, AppHeader, AppPage } from '@/components/app-chrome';
import { CardPadding } from '@/components/card';
import { InputToggle } from '@/components/input-toggle';
import { PasswordField } from '@/components/inputs/password-field';
import { TextField } from '@/components/inputs/text-field';
import { surfaceVariants } from '@workspace/ui/components/surface';
import { cn } from '@workspace/ui/lib/utils';

const selectItems = [
  { label: 'Choose one', value: null },
  { label: 'Articles', value: 'article' },
  { label: 'Projects', value: 'project' },
  { label: 'Sketches', value: 'sketch' },
];

export default function Components() {
  return (
    <AppPage>
      <AppHeader>
        <h1>Inputs</h1>
      </AppHeader>
      <AppContent>
        <CardPadding asChild>
          <form
            autoComplete="off"
            className={cn(
              surfaceVariants({ variant: 'card' }),
              'gap-6 flex max-w-lg flex-col',
            )}
          >
            <TextField label="Test 1" placeholder="Testing" pattern=".*\S.*" />
            <TextField label="Test 2" placeholder="Testing" pattern=".*\S.*" />
            <PasswordField
              label="Password"
              placeholder="Testing"
              pattern=".*\S.*"
            />
            <InputToggle label="hello" />
            <div className="flex flex-col gap-2">
              <label htmlFor="design-system-select" className="text-sm">
                Select
              </label>
              <Select items={selectItems}>
                <SelectTrigger id="design-system-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {selectItems.map((item) => (
                      <SelectItem key={item.label} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <Button variant="primary" size="md">
              Submit
            </Button>
          </form>
        </CardPadding>
      </AppContent>
    </AppPage>
  );
}
