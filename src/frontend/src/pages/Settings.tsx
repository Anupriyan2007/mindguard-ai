import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { UserProfile } from "@/hooks/useAppData";
import {
  AlertTriangle,
  Lock,
  Moon,
  Save,
  Shield,
  Sun,
  Trash2,
  User,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";

interface SettingsProps {
  userProfile: UserProfile | null;
  darkMode: boolean;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
  onClearAllData: () => Promise<void>;
  onToggleDarkMode: () => void;
  isSaving: boolean;
  isClearing: boolean;
}

export function Settings({
  userProfile,
  darkMode,
  onSaveProfile,
  onClearAllData,
  onToggleDarkMode,
  isSaving,
  isClearing,
}: SettingsProps) {
  const [name, setName] = useState(userProfile?.name ?? "");
  const [age, setAge] = useState(String(userProfile?.age ?? ""));
  const [privacyConsent, setPrivacyConsent] = useState(
    userProfile?.privacyConsent ?? false,
  );

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
      setAge(String(userProfile.age));
      setPrivacyConsent(userProfile.privacyConsent);
    }
  }, [userProfile]);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    const ageNum = Number.parseInt(age);
    if (Number.isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
      toast.error("Please enter a valid age between 13 and 120.");
      return;
    }
    if (!privacyConsent) {
      toast.error("Please accept the privacy policy to continue.");
      return;
    }
    await onSaveProfile({ name: name.trim(), age: ageNum, privacyConsent });
    toast.success("Profile saved successfully.");
  };

  const handleClearData = async () => {
    await onClearAllData();
    toast.success("All data has been deleted.");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Settings & Profile
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your account, preferences, and data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                User Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="settings-name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="settings-name"
                  data-ocid="settings.name.input"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="max-w-sm"
                />
              </div>

              {/* Age */}
              <div className="space-y-2">
                <Label htmlFor="settings-age" className="text-sm font-medium">
                  Age
                </Label>
                <Input
                  id="settings-age"
                  data-ocid="settings.age.input"
                  type="number"
                  placeholder="Your age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min={13}
                  max={120}
                  className="max-w-32"
                />
                <p className="text-xs text-muted-foreground">
                  Must be 13 or older to use this service
                </p>
              </div>

              {/* Privacy Consent */}
              <div className="flex items-start gap-3 p-4 rounded-xl border border-border bg-muted/30">
                <Checkbox
                  id="privacy-consent"
                  data-ocid="settings.consent.checkbox"
                  checked={privacyConsent}
                  onCheckedChange={(v) => setPrivacyConsent(!!v)}
                  className="mt-0.5"
                />
                <div className="space-y-1">
                  <Label
                    htmlFor="privacy-consent"
                    className="text-sm font-medium cursor-pointer"
                  >
                    I consent to data storage and processing
                  </Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    By checking this box, you agree to allow MindGuard AI to
                    store and process your mental health data on the Internet
                    Computer blockchain for the purpose of providing
                    personalized wellness insights. Your data is encrypted and
                    under your sole control.
                  </p>
                </div>
              </div>

              <Button
                data-ocid="settings.save.button"
                onClick={handleSave}
                disabled={isSaving}
                className="gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Profile
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* App Preferences */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                {darkMode ? (
                  <Moon className="w-4 h-4 text-primary" />
                ) : (
                  <Sun className="w-4 h-4 text-primary" />
                )}
                App Preferences
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  {darkMode ? (
                    <Moon className="w-5 h-5 text-primary" />
                  ) : (
                    <Sun className="w-5 h-5 text-amber-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Dark Mode
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {darkMode
                        ? "Currently in dark mode"
                        : "Currently in light mode"}
                    </p>
                  </div>
                </div>
                <Switch
                  data-ocid="header.darkmode.toggle"
                  checked={darkMode}
                  onCheckedChange={onToggleDarkMode}
                />
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-destructive">
                <Trash2 className="w-4 h-4" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
                <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Delete All My Data
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This will permanently delete all your mood entries, stress
                    records, and profile information. This action cannot be
                    undone.
                  </p>
                </div>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    data-ocid="settings.delete.button"
                    variant="destructive"
                    className="gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete All Data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent data-ocid="settings.delete.dialog">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action will permanently delete all your data stored
                      on the Internet Computer blockchain, including:
                      <ul className="list-disc list-inside mt-2 space-y-0.5 text-sm">
                        <li>Your user profile</li>
                        <li>All mood entries</li>
                        <li>All stress records and questionnaire results</li>
                      </ul>
                      <strong className="block mt-2">
                        This action cannot be undone.
                      </strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-ocid="settings.delete.cancel.button">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-ocid="settings.delete.confirm.button"
                      onClick={handleClearData}
                      disabled={isClearing}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isClearing ? "Deleting..." : "Yes, Delete Everything"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Privacy info */}
        <div className="space-y-4">
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                Privacy & Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground">
              <div className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-foreground">
                    Blockchain Storage
                  </strong>{" "}
                  — Your data is stored on the Internet Computer, a
                  decentralized blockchain network. No central server holds your
                  information.
                </p>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <Shield className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-foreground">Your Control</strong> —
                  You own your data. Only you can access, modify, or delete it.
                  We have zero ability to access your health records.
                </p>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-foreground">Never Shared</strong> —
                  Your mental health data is never sold, shared, or transmitted
                  to third parties. Ever.
                </p>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <Shield className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-foreground">HIPAA Aware</strong> —
                  While this app is for personal wellness and not a covered
                  entity under HIPAA, we follow privacy-first principles in all
                  data handling.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Clinical Disclaimer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                MindGuard AI is a personal wellness tool and is{" "}
                <strong className="text-foreground">
                  not a medical device
                </strong>
                , nor is it intended to diagnose, treat, cure, or prevent any
                mental health condition. Always consult a qualified healthcare
                professional for medical advice, diagnosis, or treatment.
              </p>
              <Badge variant="outline" className="mt-3 text-[10px]">
                For Personal Wellness Use Only
              </Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
