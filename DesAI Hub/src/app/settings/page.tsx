'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { useUser, updateDocumentNonBlocking } from "@/lib/sdk";
import { COUNTRIES } from "@/lib/countries";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, desai } = useUser();
  const { toast } = useToast();
  
  const [themePreference, setThemePreference] = useState(theme || 'system');
  const [country, setCountry] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user?.profile?.theme) {
      setThemePreference(user.profile.theme);
    } else if (theme) {
      setThemePreference(theme);
    }
    if (user?.profile?.country) {
        setCountry(user.profile.country);
    }
  }, [user, theme]);


  const handleSaveChanges = async () => {
    if (!user || !desai) {
        toast({
            variant: "destructive",
            title: "Not Logged In",
            description: "You must be logged in to save settings.",
        });
        return;
    }

    setIsSaving(true);
    setTheme(themePreference);

    // Using the User table from Prisma schema. Use the desai client.
    const userPath = `User/${user.id}`;
    const updatedSettings: { theme: string; country?: string } = { theme: themePreference };
    if (country) {
        updatedSettings.country = country;
    }
    updateDocumentNonBlocking(desai, userPath, updatedSettings);
    
    // We use a timeout to give a feeling of an async operation,
    // though the update is non-blocking.
    setTimeout(() => {
      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated.",
      });
      setIsSaving(false);
    }, 500);
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your application and profile settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Appearance</h3>
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={themePreference} onValueChange={setThemePreference} disabled={!user}>
                <SelectTrigger id="theme">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Select the theme for your dashboard. {!user && "(Login to save)"}
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Profile Settings</h3>
             <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Select value={country} onValueChange={setCountry} disabled={!user}>
                <SelectTrigger id="country">
                  <SelectValue placeholder="Select your country" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                This will help us personalize your experience, like showing prices in your local currency.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Notification Settings</h3>
            <div className="flex items-center space-x-2">
              <Checkbox id="email-notifications" disabled/>
              <Label htmlFor="email-notifications">Receive email notifications (requires login).</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="push-notifications" disabled/>
              <Label htmlFor="push-notifications">Enable push notifications (coming soon).</Label>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveChanges} disabled={isSaving || !user}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
