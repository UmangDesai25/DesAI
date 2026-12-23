
// Supabase transition of firebase-utils.ts

export interface BillingAddress {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentMethodDetails {
  type: 'CARD' | 'GPAY' | 'LOCAL';
  last4?: string;
  upiId?: string;
  provider?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  subscriptionTier: string;
  ownedModelIds: string[]; 
  theme: string;
  country?: string;
  points: number;
  credits: number; 
  isExpert?: boolean;
  expertBio?: string;
  // Billing Fields
  billingAddress?: BillingAddress;
  paymentMethodSet: boolean;
  paymentMethodDetails?: PaymentMethodDetails;
  hasCreditLine: boolean;
  creditLineLimit: number;
  paymentPin?: string;
  publicKey?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export const getUserProfile = async (desai: any, userId: string): Promise<UserProfile | null> => {
  try {
    const { data, error } = await desai
        .from('User')
        .select('*')
        .eq('id', userId)
        .single();
    
    if (error || !data) return null;
    return data as UserProfile;
  } catch (error: any) {
    return null;
  }
};

export const createUserProfile = async (desai: any, user: any): Promise<UserProfile | null> => {
    const userProfile: Partial<UserProfile> = {
      id: user.id,
      email: user.email || '',
      name: user.name || user.displayName || user.user_metadata?.full_name,
      image: user.image || user.photoURL || user.user_metadata?.avatar_url,
      subscriptionTier: 'Free',
      ownedModelIds: [], 
      theme: 'system',
      points: 0,
      credits: 50, 
      isExpert: false,
      paymentMethodSet: false,
      hasCreditLine: false,
      creditLineLimit: 0,
    };

    const { data, error } = await desai
        .from('User')
        .upsert(userProfile)
        .select()
        .single();

    if (error) {
        console.error("Error creating user profile:", error);
        return null;
    }
    return data as UserProfile;
};
