
'use client';

import { useMemo } from "react";
import Link from "next/link";
import { PLATFORMS, PLATFORM_CATEGORIES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import { TiltCard } from "@/components/spatial/tilt-card";
import { MagneticCard } from "@/components/spatial/magnetic-card";

interface PlatformGridProps {
    searchTerm: string;
    selectedCategory: typeof PLATFORM_CATEGORIES[number];
}

type GroupedPlatforms = {
    [key: string]: typeof PLATFORMS;
};

export default function PlatformGrid({ searchTerm, selectedCategory }: PlatformGridProps) {

    const categoriesToRender = useMemo(() => {
        const filteredPlatforms = PLATFORMS.filter(platform => {
            const matchesSearch = platform.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  platform.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesSearch;
        });

        const groupedPlatforms = filteredPlatforms.reduce<GroupedPlatforms>((acc, platform) => {
            const category = platform.category || 'Other';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(platform);
            return acc;
        }, {});
        
        const baseCategories = (selectedCategory === 'All' 
            ? PLATFORM_CATEGORIES.filter(c => c !== 'All') 
            : [selectedCategory]
        );

        return baseCategories
            .filter(category => groupedPlatforms[category] && groupedPlatforms[category].length > 0)
            .map(category => ({
                name: category,
                platforms: groupedPlatforms[category]
            }));
    }, [searchTerm, selectedCategory]);


    return (
        <div className="space-y-16">
            {categoriesToRender.map(category => (
                <div key={category.name} className="relative">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-8 w-2 bg-primary rounded-full"></div>
                        <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-foreground">{category.name}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                        {category.platforms.map((platform) => (
                            <Link href={platform.href} key={platform.name} target="_blank" rel="noopener noreferrer" className="group block h-full">
                                <MagneticCard strength={50} className="h-full">
                                    <TiltCard depth={15} className="h-full">
                                    <Card 
                                        className="relative h-full overflow-hidden border border-border bg-card/40 dark:bg-zinc-900/40 backdrop-blur-md shadow-sm hover:shadow-xl hover:bg-primary/5 dark:hover:bg-white/5 transition-all duration-300"
                                    >
                                        <CardContent 
                                            className="flex flex-col items-center justify-start text-center p-8 h-60 relative z-10"
                                            style={{ transform: "translateZ(30px)" }}
                                        >
                                            <div className="w-16 h-16 transition-all duration-500 group-hover:scale-110">
                                                <platform.icon className="w-full h-full" />
                                            </div>
                                            <p className="mt-6 font-bold text-center text-lg tracking-tight text-foreground">
                                                {platform.name}
                                            </p>
                                            <p className="mt-2 text-muted-foreground font-medium line-clamp-2 text-sm leading-relaxed">
                                                {platform.description}
                                            </p>
                                            
                                            {/* Hover Indicator */}
                                            <div className="absolute bottom-6 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0 flex items-center space-x-2 text-muted-foreground hover:text-foreground font-bold text-[10px] uppercase tracking-widest">
                                                <span>Launch Platform</span>
                                                <PlayCircle className="w-3.5 h-3.5" />
                                            </div>

                                            <ArrowUpRight className="absolute top-4 right-4 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                        </CardContent>
                                    </Card>
                                    </TiltCard>
                                </MagneticCard>
                            </Link>
                        ))}
                    </div>
                </div>
            ))}
            {categoriesToRender.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">No platforms found matching your criteria.</p>
                </div>
            )}
        </div>
    );
}
