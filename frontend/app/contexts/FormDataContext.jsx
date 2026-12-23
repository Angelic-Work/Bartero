import React, { createContext, useContext, useState } from 'react';

export default FormDataContext = createContext(null);

export const FormDataProvider = ({ children }) => {
    const [formData, setFormData] = useState({});
    return (
        <FormDataContext.Provider value={{ formData, setFormData }}>
            {children}
        </FormDataContext.Provider>
    );
};

export const useFormData = () => useContext(FormDataContext);
