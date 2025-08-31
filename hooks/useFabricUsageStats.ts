import { useState, useEffect, useCallback } from 'react';
import type { ProductOption } from '../types';

interface FabricUsageStats {
    [fabricId: string]: {
        count: number;
        lastUsed: number; // timestamp
    };
}

interface UseFabricUsageStatsReturn {
    getMostUsedFabrics: (options: ProductOption[], limit?: number) => ProductOption[];
    getMostUsedSheers: (options: ProductOption[], limit?: number) => ProductOption[];
    getSortedFabricOptions: (options: ProductOption[]) => ProductOption[];
    getSortedSheerOptions: (options: ProductOption[]) => ProductOption[];
    recentFabrics: ProductOption[];
    recentSheers: ProductOption[];
    addFabricUsage: (fabricId: string) => void;
    addSheerUsage: (sheerId: string) => void;
    clearStats: () => void;
}

export const useFabricUsageStats = (
    fabricOptions: ProductOption[],
    sheerOptions: ProductOption[]
): UseFabricUsageStatsReturn => {
    const [fabricStats, setFabricStats] = useState<FabricUsageStats>({});
    const [sheerStats, setSheerStats] = useState<FabricUsageStats>({});
    const [recentFabricIds, setRecentFabricIds] = useState<string[]>([]);
    const [recentSheerIds, setRecentSheerIds] = useState<string[]>([]);

    // Load stats from localStorage on mount
    useEffect(() => {
        try {
            const savedFabricStats = localStorage.getItem('curtain-pro-fabric-stats');
            const savedSheerStats = localStorage.getItem('curtain-pro-sheer-stats');
            const savedRecentFabrics = localStorage.getItem('curtain-pro-recent-fabrics');
            const savedRecentSheers = localStorage.getItem('curtain-pro-recent-sheers');
            
            if (savedFabricStats) {
                setFabricStats(JSON.parse(savedFabricStats));
            }
            if (savedSheerStats) {
                setSheerStats(JSON.parse(savedSheerStats));
            }
            if (savedRecentFabrics) {
                setRecentFabricIds(JSON.parse(savedRecentFabrics));
            }
            if (savedRecentSheers) {
                setRecentSheerIds(JSON.parse(savedRecentSheers));
            }
        } catch (error) {
            console.warn('Failed to load fabric usage stats from localStorage:', error);
        }
    }, []);

    // Save stats to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('curtain-pro-fabric-stats', JSON.stringify(fabricStats));
        } catch (error) {
            console.warn('Failed to save fabric stats to localStorage:', error);
        }
    }, [fabricStats]);

    useEffect(() => {
        try {
            localStorage.setItem('curtain-pro-sheer-stats', JSON.stringify(sheerStats));
        } catch (error) {
            console.warn('Failed to save sheer stats to localStorage:', error);
        }
    }, [sheerStats]);

    useEffect(() => {
        try {
            localStorage.setItem('curtain-pro-recent-fabrics', JSON.stringify(recentFabricIds));
        } catch (error) {
            console.warn('Failed to save recent fabrics to localStorage:', error);
        }
    }, [recentFabricIds]);

    useEffect(() => {
        try {
            localStorage.setItem('curtain-pro-recent-sheers', JSON.stringify(recentSheerIds));
        } catch (error) {
            console.warn('Failed to save recent sheers to localStorage:', error);
        }
    }, [recentSheerIds]);

    const addFabricUsage = useCallback((fabricId: string) => {
        if (!fabricId || fabricId === 'none') return;
        
        // Update usage stats
        setFabricStats(prev => ({
            ...prev,
            [fabricId]: {
                count: (prev[fabricId]?.count || 0) + 1,
                lastUsed: Date.now()
            }
        }));

        // Update recent list
        setRecentFabricIds(prev => {
            const filtered = prev.filter(id => id !== fabricId);
            return [fabricId, ...filtered].slice(0, 10);
        });
    }, []);

    const addSheerUsage = useCallback((sheerId: string) => {
        if (!sheerId || sheerId === 'none') return;
        
        // Update usage stats
        setSheerStats(prev => ({
            ...prev,
            [sheerId]: {
                count: (prev[sheerId]?.count || 0) + 1,
                lastUsed: Date.now()
            }
        }));

        // Update recent list
        setRecentSheerIds(prev => {
            const filtered = prev.filter(id => id !== sheerId);
            return [sheerId, ...filtered].slice(0, 10);
        });
    }, []);

    const getMostUsedFabrics = useCallback((options: ProductOption[], limit = 5): ProductOption[] => {
        const sortedByUsage = Object.entries(fabricStats)
            .sort(([, a], [, b]) => {
                const statsA = a as { count: number; lastUsed: number };
                const statsB = b as { count: number; lastUsed: number };
                // Sort by usage count first, then by recency
                if (statsB.count !== statsA.count) {
                    return statsB.count - statsA.count;
                }
                return statsB.lastUsed - statsA.lastUsed;
            })
            .slice(0, limit)
            .map(([id]) => id);

        return sortedByUsage
            .map(id => options.find(opt => opt.id === id))
            .filter(Boolean) as ProductOption[];
    }, [fabricStats]);

    const getMostUsedSheers = useCallback((options: ProductOption[], limit = 5): ProductOption[] => {
        const sortedByUsage = Object.entries(sheerStats)
            .sort(([, a], [, b]) => {
                const statsA = a as { count: number; lastUsed: number };
                const statsB = b as { count: number; lastUsed: number };
                // Sort by usage count first, then by recency
                if (statsB.count !== statsA.count) {
                    return statsB.count - statsA.count;
                }
                return statsB.lastUsed - statsA.lastUsed;
            })
            .slice(0, limit)
            .map(([id]) => id);

        return sortedByUsage
            .map(id => options.find(opt => opt.id === id))
            .filter(Boolean) as ProductOption[];
    }, [sheerStats]);

    const getSortedFabricOptions = useCallback((options: ProductOption[]): ProductOption[] => {
        const mostUsed = getMostUsedFabrics(options, 5);
        const mostUsedIds = new Set(mostUsed.map(f => f.id));
        const remaining = options.filter(opt => !mostUsedIds.has(opt.id) && opt.id !== 'none');
        const noneOption = options.find(opt => opt.id === 'none');

        // Return: None option (if exists), Most used, then remaining alphabetically
        return [
            ...(noneOption ? [noneOption] : []),
            ...mostUsed,
            ...remaining.sort((a, b) => a.name.localeCompare(b.name))
        ];
    }, [getMostUsedFabrics]);

    const getSortedSheerOptions = useCallback((options: ProductOption[]): ProductOption[] => {
        const mostUsed = getMostUsedSheers(options, 5);
        const mostUsedIds = new Set(mostUsed.map(s => s.id));
        const remaining = options.filter(opt => !mostUsedIds.has(opt.id) && opt.id !== 'none');
        const noneOption = options.find(opt => opt.id === 'none');

        // Return: None option (if exists), Most used, then remaining alphabetically
        return [
            ...(noneOption ? [noneOption] : []),
            ...mostUsed,
            ...remaining.sort((a, b) => a.name.localeCompare(b.name))
        ];
    }, [getMostUsedSheers]);

    const clearStats = useCallback(() => {
        setFabricStats({});
        setSheerStats({});
        setRecentFabricIds([]);
        setRecentSheerIds([]);
        localStorage.removeItem('curtain-pro-fabric-stats');
        localStorage.removeItem('curtain-pro-sheer-stats');
        localStorage.removeItem('curtain-pro-recent-fabrics');
        localStorage.removeItem('curtain-pro-recent-sheers');
    }, []);

    // Convert recent IDs to product objects
    const recentFabrics = recentFabricIds
        .map(id => fabricOptions.find(opt => opt.id === id))
        .filter(Boolean) as ProductOption[];

    const recentSheers = recentSheerIds
        .map(id => sheerOptions.find(opt => opt.id === id))
        .filter(Boolean) as ProductOption[];

    return {
        getMostUsedFabrics,
        getMostUsedSheers,
        getSortedFabricOptions,
        getSortedSheerOptions,
        recentFabrics,
        recentSheers,
        addFabricUsage,
        addSheerUsage,
        clearStats
    };
};
