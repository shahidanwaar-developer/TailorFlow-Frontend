import React, { createContext, useContext, useState } from 'react';
import type { TailorContextType, TailorMasterType } from '../lib/type';

const emptyTailor = {
    id: "",
    username: "",
    email: "",
    shopName: "",
    phone: "",
}

const TailorContext = createContext<TailorContextType>(undefined);

export const useTailorContext = () => {
    const context = useContext(TailorContext);
    if (context === undefined) {
        throw new Error('Tailor Context must be used within a ThemeProvider');
    }
    return context;
};

export const TailorContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const localAdmin = localStorage.getItem("tailor");
    const admin = localAdmin ? JSON.parse(localAdmin || "") : emptyTailor;
    const [tailorDetail, setTailorDetail] = useState<TailorMasterType>(admin || emptyTailor);
    console.log("tailorDetail1........", tailorDetail);

    return (
        <TailorContext.Provider value={{ tailorDetail, setTailorDetail }}>
            {children}
        </TailorContext.Provider>
    );
};