'use client';

import { useState, useEffect } from 'react';
import { useUser, updateDocumentNonBlocking } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import CameraCapture from '@/components/camera-capture';
import AiAvatarGenerator from '@/components/ai-avatar-generator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Bot, Camera, ShieldCheck, Edit, X, Save, Loader2, Award, Briefcase } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';


export default function ProfilePage() {
  const { user, loading, auth, desai } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [showAvatarGenerator, setShowAvatarGenerator] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');

  // Hydration safety
  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync display name once user is loaded
  useEffect(() => {
    const name = user?.name || user?.user_metadata?.full_name;
    if (name && !displayName) {
        setDisplayName(name);
    }
  }, [user, displayName]);

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/');
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
        setDisplayName(user?.name || user?.user_metadata?.full_name || '');
    }
    setIsEditing(!isEditing);
  }

  const handleSave = async () => {
    if (!user || !auth || !desai) return;

    if (!displayName.trim()) {
        toast({
            variant: 'destructive',
            title: 'Display name cannot be empty.',
        });
        return;
    }

    setIsSaving(true);
    try {
        // Update Supabase Auth metadata
        const { error: authError } = await auth.updateUser({
            data: { full_name: displayName }
        });
        if (authError) throw authError;

        // Update User table
        const { error: dbError } = await desai
            .from('User')
            .update({ name: displayName })
            .eq('id', user.id);
        if (dbError) throw dbError;

        toast({
            title: 'Profile updated!',
            description: 'Your display name has been changed.',
        });
        setIsEditing(false);
    } catch(err: any) {
        console.error("Failed to update profile: ", err);
        toast({
            variant: 'destructive',
            title: 'Update failed',
            description: err.message || 'Could not save your new display name. Please try again.'
        });
    } finally {
        setIsSaving(false);
    }
  }
  
  if (!mounted || loading) {
    return (
        <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
            <Card>
                <CardHeader className="items-center text-center">
                    <Skeleton className="h-24 w-24 rounded-full" />
                    <Skeleton className="h-8 w-48 mt-4" />
                    <Skeleton className="h-6 w-64 mt-2" />
                </CardHeader>
                <CardContent className="text-center space-y-4">
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-2/3 mx-auto" />
                    <Skeleton className="h-10 w-24 mx-auto mt-4" />
                </CardContent>
            </Card>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
            <Card className="border-destructive/20 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-destructive" />
                        Unauthorized Access
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">You must be logged in to view your profile settings.</p>
                    <div className="flex gap-4 mt-6">
                        <Button onClick={() => router.push('/login')}>Login Now</Button>
                        <Button variant="ghost" onClick={() => router.push('/')}>Back to Home</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card className={user.profile?.isExpert ? "border-primary ring-1 ring-primary/20" : ""}>
        <CardHeader className="items-center text-center relative">
          {user.profile?.isExpert && (
            <Badge className="absolute top-4 right-4 bg-primary text-white gap-1 py-1 px-3">
                <ShieldCheck className="h-3 w-3" /> VERIFIED EXPERT
            </Badge>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="relative group cursor-pointer">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={user.image || user.user_metadata?.avatar_url || undefined} alt={user.name || user.email || 'User'} />
                  <AvatarFallback>{(user.name || user.user_metadata?.full_name || user.email || 'U').charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white text-sm">Change</span>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setShowCamera(true)}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Take Photo</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowAvatarGenerator(true)}>
                <Bot className="mr-2 h-4 w-4" />
                <span>Generate with AI</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

            <div className='flex items-center gap-2'>
                {isEditing ? (
                    <Input 
                        value={displayName} 
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="text-2xl text-center font-semibold h-auto p-1"
                    />
                ) : (
                    <CardTitle className="text-2xl">{user.name || user.user_metadata?.full_name || 'Welcome!'}</CardTitle>
                )}
                
                {isEditing ? (
                    <div className='flex items-center gap-1'>
                        <Button onClick={handleSave} size="icon" variant="ghost" className="h-8 w-8 text-green-500" disabled={isSaving}>
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-5 w-5" />}
                        </Button>
                        <Button onClick={handleEditToggle} size="icon" variant="ghost" className="h-8 w-8 text-red-500" disabled={isSaving}>
                            <X className="h-5 w-5" />
                        </Button>
                    </div>
                ) : (
                    <Button onClick={handleEditToggle} size="icon" variant="ghost" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                    </Button>
                )}
            </div>
            <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <Separator />
            
            {user.profile?.isExpert && (
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2 mb-2">
                        <Briefcase className="h-4 w-4" /> Expert Credentials
                    </h3>
                    <p className="text-sm italic text-muted-foreground">{user.profile.expertBio}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-center space-y-2 p-4 bg-muted rounded-lg">
                    <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                        <Award className="h-5 w-5 text-primary" />
                        Community Stats
                    </h3>
                    <div className="text-sm text-muted-foreground">
                        <p className="text-3xl font-bold text-primary">{user.profile?.points ?? 0}</p>
                        <p className="text-[10px] uppercase font-bold tracking-tighter">Lifetime Points</p>
                    </div>
                </div>
                <div className="text-center space-y-2 p-4 bg-muted rounded-lg">
                    <h3 className="text-lg font-semibold">Account</h3>
                    <div className="text-sm text-muted-foreground">
                        <p>Tier: <span className="font-semibold text-primary">{user.profile?.subscriptionTier || 'Free'}</span></p>
                        <p>Status: <span className="font-semibold">{user.profile?.isExpert ? 'Verified Expert' : 'Standard User'}</span></p>
                    </div>
                </div>
            </div>

            {!user.profile?.isExpert && (
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
                    <CardHeader className="py-4">
                        <CardTitle className="text-sm">Join the Expert Program</CardTitle>
                        <CardDescription className="text-xs">Monetize your knowledge by verifying AI tasks.</CardDescription>
                    </CardHeader>
                    <CardContent className="py-0 pb-4">
                        <Button asChild variant="outline" size="sm" className="w-full border-blue-500 text-blue-600">
                            <Link href="/community/register-expert">Register as Expert ($10)</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            <div className='flex justify-center items-center gap-4 pt-4'>
                <Button onClick={() => router.push('/settings')}>Settings</Button>
                <Button onClick={handleSignOut} variant="outline">Sign Out</Button>
            </div>
        </CardContent>
      </Card>
      {showCamera && desai && auth && <CameraCapture user={user} desai={desai} auth={auth} onClose={() => setShowCamera(false)} />}
      {showAvatarGenerator && auth && <AiAvatarGenerator user={user} auth={auth} onClose={() => setShowAvatarGenerator(false)} />}
    </div>
  );
}
