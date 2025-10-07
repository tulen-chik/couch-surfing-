import { z } from 'zod';

export const userSchema = z.object({
  email: z.string().email(),
  displayName: z.string().min(2),
  avatarUrl: z.string().optional(),
  avatarStoragePath: z.string().optional(),
  createdAt: z.string(),
  role: z.enum(['admin', 'user']),
  settings: z.object({
    language: z.string(),
    notifications: z.boolean()
  })
});


export const couchSchema = z.object({
  name: z.string().min(2),
  address: z.string().min(2),
  phone: z.string().optional(),
  description: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  createdBy: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional()
});


// Chat schemas
export const chatMessageSchema = z.object({
  chatId: z.string(),
  senderId: z.string(),
  senderType: z.enum(['customer', 'salon']),
  senderName: z.string().min(1),
  messageType: z.enum(['text', 'image', 'file', 'system']),
  content: z.string().min(1),
  attachments: z.array(z.object({
    url: z.string().url(),
    filename: z.string(),
    size: z.number().positive(),
    type: z.string()
  })).optional(),
  status: z.enum(['sent', 'delivered', 'read', 'failed']),
  createdAt: z.string(),
  updatedAt: z.string(),
  readAt: z.string().optional(),
});

export const chatSchema = z.object({
  salonId: z.string(),
  customerUserId: z.string(),
  customerName: z.string().min(1),
  customerPhone: z.string().optional(),
  appointmentId: z.string().optional(),
  serviceId: z.string().optional(),
  status: z.enum(['active', 'archived', 'closed']),
  lastMessageAt: z.string(),
  lastMessagePreview: z.string().optional(),
  unreadCount: z.object({
    customer: z.number().int().min(0),
    salon: z.number().int().min(0),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
  archivedAt: z.string().optional(),
  closedAt: z.string().optional(),
});

export const chatParticipantSchema = z.object({
  chatId: z.string(),
  userId: z.string(),
  userType: z.enum(['customer', 'salon']),
  displayName: z.string().min(1),
  avatarUrl: z.string().url().optional(),
  isOnline: z.boolean(),
  lastSeenAt: z.string(),
  joinedAt: z.string(),
  leftAt: z.string().optional(),
});

export const chatNotificationSchema = z.object({
  chatId: z.string(),
  userId: z.string(),
  messageId: z.string(),
  type: z.enum(['new_message', 'message_read', 'chat_archived', 'chat_closed']),
  title: z.string().min(1),
  body: z.string().min(1),
  isRead: z.boolean(),
  createdAt: z.string(),
  readAt: z.string().optional(),
});


// Blog schemas
export const blogAuthorSchema = z.object({
  name: z.string().min(2),
  avatar: z.string().url().optional(),
  role: z.string().optional(),
  bio: z.string().optional(),
  social: z.object({
    instagram: z.string().url().optional(),
    telegram: z.string().url().optional(),
    website: z.string().url().optional(),
  }).optional(),
});

export const blogCategorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  color: z.string().optional(),
});

export const blogPostSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  excerpt: z.string().min(10),
  content: z.array(z.any()),
  authorId: z.string(),
  publishedAt: z.string(),
  updatedAt: z.string().optional(),
  readTime: z.number().int().positive(),
  categoryId: z.string(),
  tags: z.array(z.string()),
  image: z.string(),
  featured: z.boolean(),
  status: z.enum(['published', 'draft']),
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  }).optional(),
});
