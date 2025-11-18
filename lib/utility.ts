
export const createFormDataObject = async (formData: FormData) => {
    const formDataObject: Record<string, any> = {};
    formData.forEach((value, key) => {
        let newKey = key;
        if (key.includes('[]')) {
            newKey = key.replace('[]', '');
            if (!formDataObject[newKey]) {
                formDataObject[newKey] = [];
            }
            formDataObject[newKey].push(value);
        } else {
            formDataObject[newKey] = value;
        }
    });
    return formDataObject;
}