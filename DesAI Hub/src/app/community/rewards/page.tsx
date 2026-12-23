import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Medal, Star, Trophy, Globe, MessageSquare, Sparkles, Award } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CommunityRewardsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:py-16">
      <header className="text-center mb-12">
        <div className="flex justify-center mb-4">
            <div className="p-4 bg-yellow-500/10 rounded-3xl border-2 border-yellow-500/20 shadow-xl">
                <Trophy className="h-12 w-12 text-yellow-500" />
            </div>
        </div>
        <h1 className="text-4xl font-black tracking-tighter uppercase mb-2">Neural Reputation Protocol</h1>
        <p className="text-muted-foreground font-medium">How to earn points and climb the global leaderboards.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
                <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">AI Challenge</CardTitle>
                <CardDescription>Master the daily technical challenge audited by Gemini.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-black text-primary">+1 PT</p>
            </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
            <CardHeader>
                <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center mb-2">
                    <MessageSquare className="h-5 w-5 text-blue-500" />
                </div>
                <CardTitle className="text-lg">Internal Help</CardTitle>
                <CardDescription>Provide the winning answer to a community question.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-black text-blue-500">+1 PT</p>
            </CardContent>
        </Card>
        <Card className="bg-emerald-500/5 border-emerald-500/20">
            <CardHeader>
                <div className="h-10 w-10 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-2">
                    <Globe className="h-5 w-5 text-emerald-500" />
                </div>
                <CardTitle className="text-lg">Global Sync</CardTitle>
                <CardDescription>Answer a trending question from StackOverflow or GitHub.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-black text-emerald-500">+2 PTS</p>
            </CardContent>
        </Card>
      </div>

      <Card className="mb-12 border-2">
        <CardHeader className="text-center pb-8 border-b">
          <CardTitle className="text-2xl flex items-center justify-center gap-3">
            <Award className="h-7 w-7 text-primary" />
            Seasonal Leaderboard Prizes
          </CardTitle>
          <CardDescription>
            We reward our top contributors with premium access to the DesAI Hub reasoning core.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <Medal className="h-6 w-6 text-slate-400" />
                        <h3 className="text-xl font-bold uppercase tracking-tight">Monthly Rewards</h3>
                    </div>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-4">
                            <div className="font-black text-2xl text-yellow-500">01</div>
                            <div>
                                <p className="font-bold">1 Month of Extreme Plus</p>
                                <p className="text-sm text-muted-foreground">Full access to the Architect Loop & Veo 3.1 Studio.</p>
                            </div>
                        </li>
                        <li className="flex items-start gap-4">
                            <div className="font-black text-2xl text-slate-400">02</div>
                            <div>
                                <p className="font-bold">1 Month of Pro</p>
                                <p className="text-sm text-muted-foreground">Unlimited access to Chatbot Packages.</p>
                            </div>
                        </li>
                    </ul>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <Trophy className="h-6 w-6 text-yellow-500" />
                        <h3 className="text-xl font-bold uppercase tracking-tight">Yearly Rewards</h3>
                    </div>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-4">
                            <div className="font-black text-2xl text-yellow-500">01</div>
                            <div>
                                <p className="font-bold">1 Year of Extreme Plus</p>
                                <p className="text-sm text-muted-foreground">The ultimate prize for our Neural Champion.</p>
                            </div>
                        </li>
                        <li className="flex items-start gap-4">
                            <div className="font-black text-2xl text-slate-400">02</div>
                            <div>
                                <p className="font-bold">1 Year of Pro</p>
                                <p className="text-sm text-muted-foreground">A full year of professional AI tools.</p>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </CardContent>
        <CardFooter className="justify-center border-t bg-muted/20 py-6">
            <Button asChild className="rounded-full px-8 shadow-lg shadow-primary/20">
                <Link href="/community">Back to Hub & Start Helping</Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
