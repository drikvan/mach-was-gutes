export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  bio?: string;
  zipCode?: string;
  points: number;
  averageRating: number;
  totalRatings: number;
  createdAt: string;
  badges?: UserBadge[];
  reviewsReceived?: Review[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'FREE' | 'PAID';
  price?: number;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  zipCode?: string;
  creatorId: string;
  creator: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl' | 'averageRating'>;
  helperId?: string;
  helper?: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl' | 'averageRating'>;
  reviews?: Review[];
  createdAt: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  taskId: string;
  reviewerId: string;
  revieweeId: string;
  reviewer: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>;
  task?: Pick<Task, 'id' | 'title'>;
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
}

export interface UserBadge {
  id: string;
  badge: Badge;
  earnedAt: string;
}
