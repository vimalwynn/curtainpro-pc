import { useState, useEffect, useCallback } from 'react';
import type { ProductOption } from '../types';

interface UseRecentFabricsReturn {
    recentFabrics: ProductOption[];
    recentSheers: ProductOption[];
    addRecentFabric: (fabricId: string) => void;
    addRecentSheer: (sheerId: string) => void;
    clearRecent: () => void;
}

export const useRecentFabrics = (
    fabricOptions: ProductOption[],
    sheerOptions: ProductOption[]
): UseRecentFabricsReturn => {
    const [recentFabricIds, setRecentFabricIds] = useState<string[]>([]);
    const [recentSheerIds, setRecentSheerIds] = useState<string[]>([]);

    // Load recent fabrics from localStorage on mount
    useEffect(() => {
        try {
            const savedFabrics = localStorage.getItem('curtain-pro-recent-fabrics');
            const savedSheers = localStorage.getItem('curtain-pro-recent-sheers');
            
            if (savedFabrics) {
                setRecentFabricIds(JSON.parse(savedFabrics));
            }
            if (savedSheers) {
                setRecentSheerIds(JSON.parse(savedSheers));
            }
        } catch (error) {
            console.warn('Failed to load recent fabrics from localStorage:', error);
        }
    }, []);

    // Save to localStorage whenever recent items change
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

    const addRecentFabric = useCallback((fabricId: string) => {
        if (!fabricId || fabricId === 'none') return;
        
        setRecentFabricIds(prev => {
            const filtered = prev.filter(id => id !== fabricId);
            return [fabricId, ...filtered].slice(0, 10); // Keep only last 10
        });
    }, []);

    const addRecentSheer = useCallback((sheerId: string) => {
        if (!sheerId || sheerId === 'none') return;
        
        setRecentSheerIds(prev => {
            const filtered = prev.filter(id => id !== sheerId);
            return [sheerId, ...filtered].slice(0, 10); // Keep only last 10
        });
    }, []);

    const clearRecent = useCallback(() => {
        setRecentFabricIds([]);
        setRecentSheerIds([]);
        localStorage.removeItem('curtain-pro-recent-fabrics');
        localStorage.removeItem('curtain-pro-recent-sheers');
    }, []);

    // Convert IDs to actual product objects
    const recentFabrics = recentFabricIds
        .map(id => fabricOptions.find(opt => opt.id === id))
        .filter(Boolean) as ProductOption[];

    const recentSheers = recentSheerIds
        .map(id => sheerOptions.find(opt => opt.id === id))
        .filter(Boolean) as ProductOption[];

    return {
        recentFabrics,
        recentSheers,
        addRecentFabric,
        addRecentSheer,
        clearRecent
    };
};
