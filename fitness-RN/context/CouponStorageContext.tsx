import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Coupon {
  id: number;
  name: string;
  description: string;
  requiredVisits: number; // Kaç giriş gerekli
  rewardMonths: number; // Kaç ay hediye
  isActive: boolean;
}

export interface UserCoupon {
  couponId: number;
  userId: number;
  unlockedAt?: string;
  redeemedAt?: string;
  isRedeemed: boolean;
}

interface CouponStorageContextType {
  coupons: Coupon[];
  userCoupons: UserCoupon[];
  addCoupon: (coupon: Omit<Coupon, "id">) => void;
  updateCoupon: (id: number, couponData: Partial<Coupon>) => void;
  deleteCoupon: (id: number) => void;
  getUserCoupons: (userId: number) => Coupon[];
  redeemCoupon: (couponId: number, userId: number) => boolean;
  checkNewCoupons: (userId: number, currentVisits: number) => Coupon[];
}

const CouponStorageContext = createContext<
  CouponStorageContextType | undefined
>(undefined);

export const useCouponStorage = () => {
  const context = useContext(CouponStorageContext);
  if (!context) {
    throw new Error(
      "useCouponStorage must be used within a CouponStorageProvider"
    );
  }
  return context;
};

interface CouponStorageProviderProps {
  children: ReactNode;
}

export const CouponStorageProvider = ({
  children,
}: CouponStorageProviderProps) => {
  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      id: 1,
      name: "10 Giriş Hediyesi",
      description: "10 kez giriş yaptığında 1 aylık hediye",
      requiredVisits: 10,
      rewardMonths: 1,
      isActive: true,
    },
    {
      id: 2,
      name: "50 Giriş Hediyesi",
      description: "50 kez giriş yaptığında 2 aylık hediye",
      requiredVisits: 50,
      rewardMonths: 2,
      isActive: true,
    },
    {
      id: 3,
      name: "100 Giriş Hediyesi",
      description: "100 kez giriş yaptığında 3 aylık hediye",
      requiredVisits: 100,
      rewardMonths: 3,
      isActive: true,
    },
  ]);

  const [userCoupons, setUserCoupons] = useState<UserCoupon[]>([]);

  const addCoupon = (coupon: Omit<Coupon, "id">) => {
    const newCoupon: Coupon = {
      ...coupon,
      id: Math.max(...coupons.map((c) => c.id), 0) + 1,
    };
    setCoupons([...coupons, newCoupon]);
  };

  const updateCoupon = (id: number, couponData: Partial<Coupon>) => {
    setCoupons(
      coupons.map((coupon) =>
        coupon.id === id ? { ...coupon, ...couponData } : coupon
      )
    );
  };

  const deleteCoupon = (id: number) => {
    setCoupons(coupons.filter((coupon) => coupon.id !== id));
  };

  const getUserCoupons = (userId: number) => {
    return userCoupons
      .filter((uc) => uc.userId === userId && !uc.isRedeemed)
      .map((uc) => coupons.find((c) => c.id === uc.couponId))
      .filter((c) => c !== undefined) as Coupon[];
  };

  const redeemCoupon = (couponId: number, userId: number) => {
    const userCoupon = userCoupons.find(
      (uc) => uc.userId === userId && uc.couponId === couponId && !uc.isRedeemed
    );

    if (userCoupon) {
      setUserCoupons(
        userCoupons.map((uc) =>
          uc === userCoupon
            ? {
                ...uc,
                isRedeemed: true,
                redeemedAt: new Date().toISOString(),
              }
            : uc
        )
      );
      return true;
    }
    return false;
  };

  const checkNewCoupons = (userId: number, currentVisits: number): Coupon[] => {
    const newCoupons: Coupon[] = [];

    coupons.forEach((coupon) => {
      if (coupon.isActive && currentVisits >= coupon.requiredVisits) {
        const exists = userCoupons.find(
          (uc) => uc.userId === userId && uc.couponId === coupon.id
        );

        if (!exists) {
          const newUserCoupon: UserCoupon = {
            couponId: coupon.id,
            userId,
            unlockedAt: new Date().toISOString(),
            isRedeemed: false,
          };
          setUserCoupons((prev) => [...prev, newUserCoupon]);
          newCoupons.push(coupon);
        }
      }
    });

    return newCoupons;
  };

  return (
    <CouponStorageContext.Provider
      value={{
        coupons,
        userCoupons,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        getUserCoupons,
        redeemCoupon,
        checkNewCoupons,
      }}
    >
      {children}
    </CouponStorageContext.Provider>
  );
};
