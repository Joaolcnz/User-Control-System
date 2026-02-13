import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { motion } from "framer-motion";

export function ModeToggle() {
    const { setTheme, theme } = useTheme();

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-sm transition-colors hover:bg-white dark:hover:bg-black/70"
            aria-label="Alternar tema"
        >
            <motion.div
                initial={false}
                animate={{
                    scale: theme === "dark" ? 0 : 1,
                    rotate: theme === "dark" ? 90 : 0,
                }}
                transition={{ duration: 0.2 }}
                className="absolute"
            >
                <Sun className="h-5 w-5 text-yellow-500 fill-yellow-500/20" />
            </motion.div>
            <motion.div
                initial={false}
                animate={{
                    scale: theme === "dark" ? 1 : 0,
                    rotate: theme === "dark" ? 0 : -90,
                }}
                transition={{ duration: 0.2 }}
                className="absolute"
            >
                <Moon className="h-5 w-5 text-slate-700 dark:text-slate-100 fill-slate-700/20 dark:fill-slate-100/20" />
            </motion.div>
        </motion.button>
    );
}
