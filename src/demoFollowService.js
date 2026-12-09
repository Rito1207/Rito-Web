// Adapted from hi-crush-app/services/followService.js for the local demo.
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    where
} from './demoFirestore.js';

import { db } from './demoFirestore.js';


// FOLLOW USER
export const followUser = async (followerId, followingId) => {
  try {

    await addDoc(collection(db, 'follows'), {
      follower_id: followerId,
      following_id: followingId
    });

    return { success: true };

  } catch (error) {

    console.log('followUser error:', error);

    return {
      success: false,
      error
    };
  }
};


// UNFOLLOW USER
export const unfollowUser = async (followerId, followingId) => {
  try {

    const q = query(
      collection(db, 'follows'),
      where('follower_id', '==', followerId),
      where('following_id', '==', followingId)
    );

    const querySnapshot = await getDocs(q);

    querySnapshot.forEach(async (item) => {
      await deleteDoc(doc(db, 'follows', item.id));
    });

    return { success: true };

  } catch (error) {

    console.log('unfollow error:', error);

    return {
      success: false,
      error
    };
  }
};


// IS FOLLOWING
export const isFollowing = async (followerId, followingId) => {
  try {

    const q = query(
      collection(db, 'follows'),
      where('follower_id', '==', followerId),
      where('following_id', '==', followingId)
    );

    const querySnapshot = await getDocs(q);

    return {
      success: true,
      data: !querySnapshot.empty
    };

  } catch (error) {

    console.log('isFollowing error:', error);

    return {
      success: false,
      data: false
    };
  }
};


// FOLLOWERS COUNT
export const getFollowersCount = async (userId) => {
  try {

    const q = query(
      collection(db, 'follows'),
      where('following_id', '==', userId)
    );

    const querySnapshot = await getDocs(q);

    return {
      success: true,
      count: querySnapshot.size
    };

  } catch (error) {

    console.log('followers count error:', error);

    return {
      success: false,
      count: 0
    };
  }
};


// FOLLOWING COUNT
export const getFollowingCount = async (userId) => {
  try {

    const q = query(
      collection(db, 'follows'),
      where('follower_id', '==', userId)
    );

    const querySnapshot = await getDocs(q);

    return {
      success: true,
      count: querySnapshot.size
    };

  } catch (error) {

    console.log('following count error:', error);

    return {
      success: false,
      count: 0
    };
  }
};


// MUTUAL FOLLOW
export const checkMutualFollow = async (userId, targetUserId) => {
  try {

    const q1 = query(
      collection(db, 'follows'),
      where('follower_id', '==', userId),
      where('following_id', '==', targetUserId)
    );

    const q2 = query(
      collection(db, 'follows'),
      where('follower_id', '==', targetUserId),
      where('following_id', '==', userId)
    );

    const currentUserFollow = await getDocs(q1);
    const targetUserFollow = await getDocs(q2);

    return {
      success: true,
      data:
        !currentUserFollow.empty &&
        !targetUserFollow.empty
    };

  } catch (error) {

    console.log('mutual follow error:', error);

    return {
      success: false,
      data: false
    };
  }
};