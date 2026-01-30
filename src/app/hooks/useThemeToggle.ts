import { Moon, Sun } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { useApp } from '@/app/contexts/AppContext';

export function useThemeToggle() {
  const { theme, toggleTheme } = useApp();

  return { theme, toggleTheme };
}

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
//   const { theme, toggleTheme } = useThemeToggle();

//   return (
//     <Button
//       variant="ghost"
//       size="icon"
//       onClick={toggleTheme}
//       className={className}
//       title={theme === 'dark' ? 'Trocar para modo claro' : 'Trocar para modo escuro'}
//     >
//       {theme === 'dark' ? (
//         <Sun className="h-5 w-5" />
//       ) : (
//         <Moon className="h-5 w-5" />
//       )}
//     </Button>
//   );
}