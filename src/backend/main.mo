import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Like = {
    user : Principal;
    timestamp : Time.Time;
  };

  type Comment = {
    author : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  type Post = {
    id : Nat;
    author : Principal;
    media : Storage.ExternalBlob;
    caption : Text;
    timestamp : Time.Time;
    likes : [Like];
    comments : [Comment];
  };

  type Story = {
    id : Nat;
    author : Principal;
    media : Storage.ExternalBlob;
    caption : Text;
    timestamp : Time.Time;
    viewers : [Principal];
  };

  type Message = {
    id : Nat;
    author : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  type Conversation = {
    id : Nat;
    participants : [Principal];
    messages : [Message];
  };

  type UserProfile = {
    username : Text;
    bio : Text;
    avatar : Storage.ExternalBlob;
    followers : Nat;
    following : Nat;
  };

  type Notification = {
    id : Nat;
    user : Principal;
    message : Text;
    timestamp : Time.Time;
    read : Bool;
  };

  let posts = Map.empty<Nat, Post>();
  let stories = Map.empty<Nat, Story>();
  let conversations = Map.empty<Nat, Conversation>();
  let notifications = Map.empty<Nat, Notification>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let followRelations = Map.empty<Principal, [Principal]>();

  var nextPostId = 0;
  var nextStoryId = 0;
  var nextConversationId = 0;
  var nextMessageId = 0;
  var nextNotificationId = 0;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Management (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // Anyone can view public profiles
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Post Management
  public shared ({ caller }) func createPost(media : Storage.ExternalBlob, caption : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let newPost = {
      id = nextPostId;
      author = caller;
      media;
      caption;
      timestamp = Time.now();
      likes = [];
      comments = [];
    };
    posts.add(nextPostId, newPost);
    nextPostId += 1;
    nextPostId - 1;
  };

  public shared ({ caller }) func likePost(postId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };
    switch (posts.get(postId)) {
      case (null) { false };
      case (?post) {
        // Check if already liked
        let alreadyLiked = post.likes.find(
          func(like) { like.user == caller }
        );
        if (alreadyLiked != null) {
          return false;
        };
        let newLike = {
          user = caller;
          timestamp = Time.now();
        };
        let newLikes = post.likes.concat([newLike]);
        let updatedPost = { post with likes = newLikes };
        posts.add(postId, updatedPost);
        // Create notification for post author
        if (post.author != caller) {
          ignore await createNotificationInternal(post.author, "Someone liked your post");
        };
        true;
      };
    };
  };

  public shared ({ caller }) func unlikePost(postId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };
    switch (posts.get(postId)) {
      case (null) { false };
      case (?post) {
        let filteredLikes = post.likes.filter(
          func(like) { like.user != caller }
        );
        let updatedPost = { post with likes = filteredLikes };
        posts.add(postId, updatedPost);
        true;
      };
    };
  };

  public shared ({ caller }) func addComment(postId : Nat, text : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment on posts");
    };
    switch (posts.get(postId)) {
      case (null) { false };
      case (?post) {
        let newComment = {
          author = caller;
          text;
          timestamp = Time.now();
        };
        let newComments = post.comments.concat([newComment]);
        let updatedPost = { post with comments = newComments };
        posts.add(postId, updatedPost);
        // Create notification for post author
        if (post.author != caller) {
          ignore await createNotificationInternal(post.author, "Someone commented on your post");
        };
        true;
      };
    };
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    // Anyone can view all posts (explore feed)
    posts.values().toArray();
  };

  public query ({ caller }) func getPost(postId : Nat) : async ?Post {
    // Anyone can view individual posts
    posts.get(postId);
  };

  public query ({ caller }) func getHomeFeed() : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view home feed");
    };
    // Get posts from followed users + own posts
    let following = switch (followRelations.get(caller)) {
      case (null) { [] };
      case (?f) { f };
    };
    let relevantPosts = posts.values().toArray().filter(
      func(post) {
        post.author == caller or following.find<Principal>(func(p) { p == post.author }) != null
      }
    );
    relevantPosts;
  };

  // Follow/Unfollow
  public shared ({ caller }) func followUser(user : Principal) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };
    if (caller == user) {
      Runtime.trap("Cannot follow yourself");
    };
    let currentFollowing = switch (followRelations.get(caller)) {
      case (null) { [] };
      case (?f) { f };
    };
    // Check if already following
    let alreadyFollowing = currentFollowing.find(func(p) { p == user });
    if (alreadyFollowing != null) {
      return false;
    };
    let newFollowing = currentFollowing.concat([user]);
    followRelations.add(caller, newFollowing);
    // Update follower/following counts
    await updateFollowCounts(caller, user);
    // Create notification
    ignore await createNotificationInternal(user, "Someone followed you");
    true;
  };

  public shared ({ caller }) func unfollowUser(user : Principal) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };
    let currentFollowing = switch (followRelations.get(caller)) {
      case (null) { return false };
      case (?f) { f };
    };
    let newFollowing = currentFollowing.filter(func(p) { p != user });
    followRelations.add(caller, newFollowing);
    await updateFollowCounts(caller, user);
    true;
  };

  // Story Management
  public shared ({ caller }) func createStory(media : Storage.ExternalBlob, caption : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create stories");
    };
    let newStory = {
      id = nextStoryId;
      author = caller;
      media;
      caption;
      timestamp = Time.now();
      viewers = [];
    };
    stories.add(nextStoryId, newStory);
    nextStoryId += 1;
    nextStoryId - 1;
  };

  public query ({ caller }) func getAllStories() : async [Story] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stories");
    };
    // Filter stories within 24 hours
    let now = Time.now();
    let twentyFourHours = 24 * 60 * 60 * 1_000_000_000;
    let activeStories = stories.values().toArray().filter(
      func(story) {
        (now - story.timestamp) < twentyFourHours
      }
    );
    activeStories;
  };

  public shared ({ caller }) func markStoryAsViewed(storyId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stories");
    };
    switch (stories.get(storyId)) {
      case (null) { false };
      case (?story) {
        // Check if already viewed
        let alreadyViewed = story.viewers.find(func(p) { p == caller });
        if (alreadyViewed != null) {
          return false;
        };
        let newViewers = story.viewers.concat([caller]);
        let updatedStory = { story with viewers = newViewers };
        stories.add(storyId, updatedStory);
        true;
      };
    };
  };

  // Direct Messages
  public shared ({ caller }) func sendMessage(receiver : Principal, text : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    if (caller == receiver) {
      Runtime.trap("Cannot send message to yourself");
    };
    // Check if conversation already exists
    let existingConv = findConversation(caller, receiver);
    switch (existingConv) {
      case (?convId) {
        ignore await addMessage(convId, text);
        return convId;
      };
      case (null) {
        let participants = [caller, receiver];
        let newMessage = {
          id = nextMessageId;
          author = caller;
          text;
          timestamp = Time.now();
        };
        let newConversation = {
          id = nextConversationId;
          participants;
          messages = [newMessage];
        };
        conversations.add(nextConversationId, newConversation);
        nextConversationId += 1;
        nextMessageId += 1;
        // Create notification
        ignore await createNotificationInternal(receiver, "You have a new message");
        newConversation.id;
      };
    };
  };

  public shared ({ caller }) func addMessage(conversationId : Nat, text : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    switch (conversations.get(conversationId)) {
      case (null) { false };
      case (?conversation) {
        // Verify caller is a participant
        let isParticipant = conversation.participants.find(
          func(p) { p == caller }
        );
        if (isParticipant == null) {
          Runtime.trap("Unauthorized: You are not a participant in this conversation");
        };
        let newMessage = {
          id = nextMessageId;
          author = caller;
          text;
          timestamp = Time.now();
        };
        let newMessages = conversation.messages.concat([newMessage]);
        let updatedConversation = { conversation with messages = newMessages };
        conversations.add(conversationId, updatedConversation);
        nextMessageId += 1;
        // Notify other participant
        let otherParticipant = conversation.participants.find(
          func(p) { p != caller }
        );
        switch (otherParticipant) {
          case (?other) {
            ignore await createNotificationInternal(other, "You have a new message");
          };
          case (null) {};
        };
        true;
      };
    };
  };

  public query ({ caller }) func getConversation(conversationId : Nat) : async ?Conversation {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };
    switch (conversations.get(conversationId)) {
      case (null) { null };
      case (?conversation) {
        // Verify caller is a participant
        let isParticipant = conversation.participants.find(
          func(p) { p == caller }
        );
        if (isParticipant == null) {
          Runtime.trap("Unauthorized: You are not a participant in this conversation");
        };
        ?conversation;
      };
    };
  };

  public query ({ caller }) func getAllConversations() : async [Conversation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };
    // Only return conversations where caller is a participant
    let userConversations = conversations.values().toArray().filter(
      func(conv) {
        conv.participants.find<Principal>(func(p) { p == caller }) != null
      }
    );
    userConversations;
  };

  // Notifications
  public shared ({ caller }) func addNotification(user : Principal, message : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create notifications");
    };
    await createNotificationInternal(user, message);
  };

  public query ({ caller }) func getAllNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    // Only return notifications for the caller
    let userNotifications = notifications.values().toArray().filter(
      func(notif) { notif.user == caller }
    );
    userNotifications;
  };

  public shared ({ caller }) func markNotificationAsRead(notificationId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    switch (notifications.get(notificationId)) {
      case (null) { false };
      case (?notification) {
        // Verify notification belongs to caller
        if (notification.user != caller) {
          Runtime.trap("Unauthorized: This notification does not belong to you");
        };
        let updatedNotification = { notification with read = true };
        notifications.add(notificationId, updatedNotification);
        true;
      };
    };
  };

  // Helper Functions
  func createNotificationInternal(user : Principal, message : Text) : async Nat {
    let newNotification = {
      id = nextNotificationId;
      user;
      message;
      timestamp = Time.now();
      read = false;
    };
    notifications.add(nextNotificationId, newNotification);
    nextNotificationId += 1;
    nextNotificationId - 1;
  };

  func findConversation(user1 : Principal, user2 : Principal) : ?Nat {
    let convs = conversations.entries().toArray();
    let found = convs.find(
      func((id, conv)) {
        let hasUser1 = conv.participants.find<Principal>(func(p) { p == user1 }) != null;
        let hasUser2 = conv.participants.find<Principal>(func(p) { p == user2 }) != null;
        hasUser1 and hasUser2
      }
    );
    switch (found) {
      case (?(id, _)) { ?id };
      case (null) { null };
    };
  };

  func updateFollowCounts(follower : Principal, followee : Principal) : async () {
    // Update follower's following count
    switch (userProfiles.get(follower)) {
      case (?profile) {
        let following = switch (followRelations.get(follower)) {
          case (null) { 0 };
          case (?f) { f.size() };
        };
        let updatedProfile = { profile with following = following };
        userProfiles.add(follower, updatedProfile);
      };
      case (null) {};
    };
    // Update followee's followers count
    switch (userProfiles.get(followee)) {
      case (?profile) {
        let followers = countFollowers(followee);
        let updatedProfile = { profile with followers = followers };
        userProfiles.add(followee, updatedProfile);
      };
      case (null) {};
    };
  };

  func countFollowers(user : Principal) : Nat {
    let allRelations = followRelations.entries().toArray();
    var count = 0;
    for ((follower, following) in allRelations.vals()) {
      let isFollowing = following.find(func(p) { p == user });
      if (isFollowing != null) {
        count += 1;
      };
    };
    count;
  };
};
