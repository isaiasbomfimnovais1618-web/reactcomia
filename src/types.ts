export interface TattooItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
  artist: string;
  techDetails: string;
  altText: string;
}

export interface Artist {
  id: string;
  name: string;
  role: string;
  specialty: string;
  avatarUrl: string;
  bio: string;
}

export interface AIConcept {
  conceptName: string;
  poeticDescription: string;
  visualElements: string[];
  painLevelEstimation: string;
  estimatedSessions: string;
  technicalNotes: string;
  artistPrompt: string;
}

export interface Booking {
  id?: string;
  name: string;
  email: string;
  artist: string;
  style: string;
  placement: string;
  message: string;
  aiConcept?: AIConcept | null;
  createdAt?: string;
  status?: string;
}
