export interface Notification {
  id: string;
  user: string;
  title: string;
  message: string;
  type: 'request_assigned' | 'status_changed' | 'comment_added' | 'low_stock' | 'purchase_request' | 'deadline_approaching' | 'general';
  relatedRequest?: string;
  relatedPurchaseRequest?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}