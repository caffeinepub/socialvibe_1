import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface Comment {
    text: string;
    author: Principal;
    timestamp: Time;
}
export interface Like {
    user: Principal;
    timestamp: Time;
}
export interface Story {
    id: bigint;
    media: ExternalBlob;
    author: Principal;
    viewers: Array<Principal>;
    timestamp: Time;
    caption: string;
}
export interface Post {
    id: bigint;
    media: ExternalBlob;
    author: Principal;
    likes: Array<Like>;
    timestamp: Time;
    caption: string;
    comments: Array<Comment>;
}
export interface Notification {
    id: bigint;
    read: boolean;
    user: Principal;
    message: string;
    timestamp: Time;
}
export interface Message {
    id: bigint;
    text: string;
    author: Principal;
    timestamp: Time;
}
export interface Conversation {
    id: bigint;
    participants: Array<Principal>;
    messages: Array<Message>;
}
export interface UserProfile {
    bio: string;
    username: string;
    followers: bigint;
    following: bigint;
    avatar: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: bigint, text: string): Promise<boolean>;
    addMessage(conversationId: bigint, text: string): Promise<boolean>;
    addNotification(user: Principal, message: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(media: ExternalBlob, caption: string): Promise<bigint>;
    createStory(media: ExternalBlob, caption: string): Promise<bigint>;
    followUser(user: Principal): Promise<boolean>;
    getAllConversations(): Promise<Array<Conversation>>;
    getAllNotifications(): Promise<Array<Notification>>;
    getAllPosts(): Promise<Array<Post>>;
    getAllStories(): Promise<Array<Story>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversation(conversationId: bigint): Promise<Conversation | null>;
    getHomeFeed(): Promise<Array<Post>>;
    getPost(postId: bigint): Promise<Post | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    likePost(postId: bigint): Promise<boolean>;
    markNotificationAsRead(notificationId: bigint): Promise<boolean>;
    markStoryAsViewed(storyId: bigint): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(receiver: Principal, text: string): Promise<bigint>;
    unfollowUser(user: Principal): Promise<boolean>;
    unlikePost(postId: bigint): Promise<boolean>;
}
