import { create } from "zustand";

export interface Coupon {
  id: number;
  name: string;
  description: string;
  requiredVisits: number;
  rewardMonths: number;
  isActive: boolean;
}

export interface UserCoupon {
  couponId: number;
  userId: number;
  unlockedAt?: string;
  redeemedAt?: string;
  isRedeemed: boolean;
}

interface CouponStore {
  coupons: Coupon[];
  userCoupons: UserCoupon[];

  // Actions
  addCoupon: (coupon: Omit<Coupon, "id">) => void;
  updateCoupon: (id: number, couponData: Partial<Coupon>) => void;
  deleteCoupon: (id: number) => void;
  getUserCoupons: (userId: number) => Coupon[];
  redeemCoupon: (couponId: number, userId: number) => boolean;
  checkNewCoupons: (userId: number, currentVisits: number) => Coupon[];
}

export const useCouponStore = create<CouponStore>((set, get) => ({
  coupons: [],
  userCoupons: [],

  addCoupon: (coupon) => {
    const { coupons } = get();
    const newCoupon: Coupon = {
      ...coupon,
      id: Math.max(...coupons.map((c) => c.id), 0) + 1,
    };
    set({ coupons: [...coupons, newCoupon] });
  },

  updateCoupon: (id, couponData) => {
    const { coupons } = get();
    set({
      coupons: coupons.map((coupon) =>
        coupon.id === id ? { ...coupon, ...couponData } : coupon
      ),
    });
  },

  deleteCoupon: (id) => {
    const { coupons } = get();
    set({ coupons: coupons.filter((coupon) => coupon.id !== id) });
  },

  getUserCoupons: (userId) => {
    const { coupons, userCoupons } = get();
    const userCouponIds = userCoupons
      .filter((uc) => uc.userId === userId && !uc.isRedeemed)
      .map((uc) => uc.couponId);

    return coupons.filter((coupon) => userCouponIds.includes(coupon.id));
  },

  redeemCoupon: (couponId, userId) => {
    const { userCoupons } = get();
    const userCoupon = userCoupons.find(
      (uc) => uc.couponId === couponId && uc.userId === userId && !uc.isRedeemed
    );

    if (!userCoupon) return false;

    set({
      userCoupons: userCoupons.map((uc) =>
        uc.couponId === couponId && uc.userId === userId
          ? {
              ...uc,
              isRedeemed: true,
              redeemedAt: new Date().toISOString(),
            }
          : uc
      ),
    });

    return true;
  },

  checkNewCoupons: (userId, currentVisits) => {
    const { coupons, userCoupons } = get();
    const newUnlockedCoupons: Coupon[] = [];

    coupons.forEach((coupon) => {
      if (!coupon.isActive) return;

      const alreadyUnlocked = userCoupons.some(
        (uc) => uc.userId === userId && uc.couponId === coupon.id
      );

      if (!alreadyUnlocked && currentVisits >= coupon.requiredVisits) {
        const newUserCoupon: UserCoupon = {
          couponId: coupon.id,
          userId: userId,
          unlockedAt: new Date().toISOString(),
          isRedeemed: false,
        };

        set({
          userCoupons: [...get().userCoupons, newUserCoupon],
        });

        newUnlockedCoupons.push(coupon);
      }
    });

    return newUnlockedCoupons;
  },
}));
