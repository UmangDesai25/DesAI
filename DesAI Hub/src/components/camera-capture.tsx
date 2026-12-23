'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Camera, RefreshCcw, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { SupabaseClient } from '@supabase/supabase-js';

interface CameraCaptureProps {
  user: any;
  onClose: () => void;
  auth: any;
  desai: SupabaseClient | null;
}

export default function CameraCapture({ user, onClose, auth, desai }: CameraCaptureProps) {
  const [imageData, setImageData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access the camera. Please check permissions.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setImageData(dataUrl);
        stopCamera();
      }
    }
  };

  const retakePhoto = () => {
    setImageData(null);
    startCamera();
  };

  const savePhoto = async () => {
    if (!imageData || !auth || !desai || !user) return;
    
    try {
        // Convert base64 to Blob
        const base64Response = await fetch(imageData);
        const blob = await base64Response.blob();
        const fileName = `${user.id}/avatar-${Date.now()}.png`;

        // Upload to Supabase Storage (assuming 'avatars' bucket exists)
        const { data: uploadData, error: uploadError } = await desai.storage
            .from('avatars')
            .upload(fileName, blob, {
                contentType: 'image/png',
                upsert: true
            });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = desai.storage
            .from('avatars')
            .getPublicUrl(fileName);

        // Update Supabase Auth metadata
        const { error: authError } = await auth.updateUser({
            data: { avatar_url: publicUrl }
        });
        if (authError) throw authError;

        // Update User table in DB
        const { error: dbError } = await desai
            .from('User')
            .update({ image: publicUrl })
            .eq('id', user.id);
        if (dbError) throw dbError;

        toast({
            title: "Profile Picture Updated",
            description: "Your new profile picture has been saved.",
        });
        onClose();
    } catch (error: any) {
        console.error("Error updating profile picture:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: error.message || "Could not save your new profile picture.",
        });
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Profile Picture</DialogTitle>
          <DialogDescription>
            Center your face in the frame and capture a new photo.
          </DialogDescription>
        </DialogHeader>
        <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
          {imageData ? (
            <img src={imageData} alt="Captured" className="h-full w-full object-cover" />
          ) : (
            <video ref={videoRef} autoPlay playsInline className="h-full w-full object-cover" />
          )}
          {error && <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">{error}</div>}
        </div>
        <DialogFooter>
          {imageData ? (
            <>
              <Button variant="outline" onClick={retakePhoto}>
                <RefreshCcw className="mr-2 h-4 w-4" /> Retake
              </Button>
              <Button onClick={savePhoto}>
                <Check className="mr-2 h-4 w-4" /> Save Photo
              </Button>
            </>
          ) : (
            <Button onClick={capturePhoto} disabled={!!error}>
              <Camera className="mr-2 h-4 w-4" /> Capture
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
