export type UserRole = 'student' | 'teacher';

export type TrackTag = 'k3_empathy' | 'hs_debate' | 'material_qa';

export type TrackFilter = 'all' | TrackTag;

export interface Profile {
  id: string;
  displayName: string;
  role: UserRole;
}

export interface Reply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  trackTag: TrackTag;
  title: string;
  content: string;
  sourceRef: string | null;
  isPinned: boolean;
  likesCount: number;
  likedByMe: boolean;
  replies: Reply[];
  createdAt: string;
}

export interface CreatePostInput {
  trackTag: TrackTag;
  title: string;
  content: string;
  sourceRef: string | null;
}

export interface AuthCredentials {
  email: string;
  password: string;
  displayName?: string;
}

export interface CurriculumResource {
  id: string;
  folderCode: string;
  title: string;
  organization: string;
  gradeLevel: string;
  summary: string;
  referenceUrl: string;
  trackTag: TrackTag;
}
