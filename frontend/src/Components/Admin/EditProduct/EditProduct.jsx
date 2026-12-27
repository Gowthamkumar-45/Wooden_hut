import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form, Input, Button, Select, Upload, message, Spin } from 'antd';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Info, Box, Image as ImageIcon, Upload as UploadIcon, X } from 'lucide-react';
import { SITE_CONTENT } from '../../../constants/content';

const { Option } = Select;

const productSchema = yup.object().shape({
    name: yup.string().required("Product name is required"),
    category: yup.number().required("Category is required"),
    subCategory: yup.number().required("Sub-category is required"),
    description: yup.string().min(20, "Description should be at least 20 characters").required(),
    material: yup.string().required("Material is required"),
    color: yup.string().required("Color is required"),
    dimensions: yup.string().nullable(),
    storage: yup.string().required("Storage details are required"),
    in_stock: yup.boolean()
});

// Form field → key in currentImages (the photo already on the product).
const PHOTO_SLOTS = [
    { field: 'mainImage', current: 'main', label: 'Main photo' },
    { field: 'gallery1', current: 'image2', label: 'Extra photo 1' },
    { field: 'gallery2', current: 'image3', label: 'Extra photo 2' },
    { field: 'gallery3', current: 'image4', label: 'Extra photo 3' },
    { field: 'gallery4', current: 'image5', label: 'Extra photo 4' },
];

// Same "Label *" style as the Add Product page (antd puts the star first).
const requiredMark = (label, { required }) => (
    <>{label}{required && <span className="pf-req" aria-hidden="true">*</span>}</>
);

const EditProduct = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [subCategoriesList, setSubCategoriesList] = useState([]);
    const [currentImages, setCurrentImages] = useState({});
    // Local previews of photos picked in this session (not saved yet).
    const [newPreviews, setNewPreviews] = useState({});

    const { handleSubmit, control, reset, watch, setValue, getValues, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(productSchema)
    });

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        const base = SITE_CONTENT.api.base.endsWith('/') ? SITE_CONTENT.api.base.slice(0, -1) : SITE_CONTENT.api.base;
        const imgPath = path.startsWith('/') ? path : `/${path}`;
        return `${base}${imgPath}`;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const catRes = await fetch(`${SITE_CONTENT.api.base}/api/categories/`);
                const catData = await catRes.json();
                setCategories(catData);

                const prodRes = await fetch(`${SITE_CONTENT.api.base}/api/products/${productId}/`);
                if (prodRes.ok) {
                    const prodData = await prodRes.json();
                    setCurrentImages({
                        main: getImageUrl(prodData.main_image),
                        image2: getImageUrl(prodData.image2),
                        image3: getImageUrl(prodData.image3),
                        image4: getImageUrl(prodData.image4),
                        image5: getImageUrl(prodData.image5)
                    });
                    reset({
                        name: prodData.name,
                        category: prodData.category,
                        subCategory: prodData.sub_category,
                        description: prodData.description,
                        material: prodData.material,
                        color: prodData.color,
                        dimensions: prodData.dimensions || '',
                        storage: prodData.storage || '',
                        in_stock: prodData.in_stock
                    });
                    const initialCat = catData.find(c => c.id === prodData.category);
                    setSubCategoriesList(initialCat ? initialCat.subcategories : []);
                }
            } catch (err) {
                message.error("Failed to load product data.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [productId, reset]);

    const selectedCategoryId = watch("category");

    useEffect(() => {
        if (selectedCategoryId && categories.length > 0) {
            const cat = categories.find(c => c.id === selectedCategoryId);
            const subs = cat ? cat.subcategories : [];
            setSubCategoriesList(subs);

            // Only clear the sub-category if it no longer belongs to the selected
            // category — this preserves the product's original sub-category on
            // initial load, but drops it if the admin actively changes the category.
            const currentSub = getValues('subCategory');
            if (currentSub && !subs.some(s => s.id === currentSub)) {
                setValue('subCategory', undefined);
            }
        }
    }, [selectedCategoryId, categories, getValues, setValue]);

    const onSubmit = async (data) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('category', data.category);
        formData.append('sub_category', data.subCategory);
        formData.append('description', data.description);
        formData.append('material', data.material);
        formData.append('color', data.color);
        if (data.dimensions) formData.append('dimensions', data.dimensions);
        formData.append('storage', data.storage);
        formData.append('in_stock', data.in_stock);

        if (data.mainImage?.fileList?.[0]) formData.append('main_image', data.mainImage.fileList[0].originFileObj);
        if (data.gallery1?.fileList?.[0]) formData.append('image2', data.gallery1.fileList[0].originFileObj);
        if (data.gallery2?.fileList?.[0]) formData.append('image3', data.gallery2.fileList[0].originFileObj);
        if (data.gallery3?.fileList?.[0]) formData.append('image4', data.gallery3.fileList[0].originFileObj);
        if (data.gallery4?.fileList?.[0]) formData.append('image5', data.gallery4.fileList[0].originFileObj);

        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch(`${SITE_CONTENT.api.base}/api/products/${productId}/`, {
                method: 'PATCH',
                headers: { 'Authorization': `Token ${token}` },
                body: formData
            });

            if (response.ok) {
                message.success("Product updated.");
                navigate('/admin/products');
            } else {
                message.error("Failed to update product.");
            }
        } catch (error) {
            message.error("Network error. Please try again.");
        }
    };

    const pickPhoto = (fieldName, info, onChange) => {
        onChange(info);
        const file = info.fileList?.[0]?.originFileObj;
        const url = file ? URL.createObjectURL(file) : null;
        setNewPreviews(prev => ({ ...prev, [fieldName]: url }));
    };

    const undoPhoto = (fieldName, onChange) => {
        onChange(undefined);
        setNewPreviews(prev => ({ ...prev, [fieldName]: null }));
    };

    if (loading) {
        return (
            <div className="product-form-page edit-product-page">
                <div className="adm-loading"><Spin /><span>Loading product…</span></div>
            </div>
        );
    }

    return (
        <div className="product-form-page edit-product-page">
            <Link to="/admin/products" className="adm-back-link">
                <ArrowLeft size={16} /> Back to products
            </Link>

            <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className="pf-layout" requiredMark={requiredMark}>
                <div className="pf-main">
                    <section className="adm-card">
                        <h3 className="adm-card-title"><Info size={18} /> Basic information</h3>
                        <div className="pf-grid">
                            <Form.Item label="Product name" required className="pf-full" validateStatus={errors.name ? "error" : ""} help={errors.name?.message}>
                                <Controller name="name" control={control} render={({ field }) => <Input {...field} />} />
                            </Form.Item>

                            <Form.Item label="Category" required validateStatus={errors.category ? "error" : ""} help={errors.category?.message}>
                                <Controller name="category" control={control} render={({ field }) => (
                                    <Select {...field} placeholder="Select category">
                                        {categories.map(cat => (
                                            <Option key={cat.id} value={cat.id}>{cat.name}</Option>
                                        ))}
                                    </Select>
                                )} />
                            </Form.Item>

                            <Form.Item label="Sub-category" required validateStatus={errors.subCategory ? "error" : ""} help={errors.subCategory?.message}>
                                <Controller name="subCategory" control={control} render={({ field }) => (
                                    <Select {...field} placeholder="Select sub-category">
                                        {subCategoriesList.map(sub => (
                                            <Option key={sub.id} value={sub.id}>{sub.name}</Option>
                                        ))}
                                    </Select>
                                )} />
                            </Form.Item>

                            <Form.Item label="Description" required className="pf-full" validateStatus={errors.description ? "error" : ""} help={errors.description?.message}>
                                <Controller name="description" control={control} render={({ field }) => <Input.TextArea {...field} rows={5} />} />
                            </Form.Item>
                        </div>
                    </section>

                    <section className="adm-card">
                        <h3 className="adm-card-title"><Box size={18} /> Specifications</h3>
                        <div className="pf-grid">
                            <Form.Item label="Material" required validateStatus={errors.material ? "error" : ""} help={errors.material?.message}>
                                <Controller name="material" control={control} render={({ field }) => <Input {...field} placeholder="E.g. A Grade Teakwood" />} />
                            </Form.Item>

                            <Form.Item label="Colour / finish" required validateStatus={errors.color ? "error" : ""} help={errors.color?.message}>
                                <Controller name="color" control={control} render={({ field }) => <Input {...field} placeholder="E.g. Walnut Finish" />} />
                            </Form.Item>

                            <Form.Item label="Dimensions" validateStatus={errors.dimensions ? "error" : ""} help={errors.dimensions?.message}>
                                <Controller name="dimensions" control={control} render={({ field }) => <Input {...field} placeholder="E.g. 80 H X 35 W X 30 D" />} />
                            </Form.Item>

                            <Form.Item label="Storage" required validateStatus={errors.storage ? "error" : ""} help={errors.storage?.message}>
                                <Controller name="storage" control={control} render={({ field }) => <Input {...field} placeholder="E.g. Side drawers" />} />
                            </Form.Item>
                        </div>
                    </section>
                </div>

                <aside className="pf-side">
                    <section className="adm-card">
                        <h3 className="adm-card-title"><ImageIcon size={18} /> Photos</h3>
                        <p className="pf-hint">Click a photo to replace it. Changes are saved when you press <strong>Save changes</strong>. .webp files only.</p>

                        <div className="pf-photos">
                            {PHOTO_SLOTS.map(slot => (
                                <div key={slot.field} className={`pf-photo ${slot.field === 'mainImage' ? 'pf-photo-main' : ''}`}>
                                    <Controller name={slot.field} control={control} render={({ field }) => {
                                        const src = newPreviews[slot.field] || currentImages[slot.current];
                                        return (
                                            <>
                                                <Upload
                                                    accept=".webp"
                                                    maxCount={1}
                                                    beforeUpload={() => false}
                                                    showUploadList={false}
                                                    onChange={(info) => pickPhoto(slot.field, info, field.onChange)}
                                                    className="pf-photo-upload"
                                                >
                                                    <div className={`pf-photo-box ${src ? 'has-image' : ''}`} title={slot.label} aria-label={src ? `Replace ${slot.label.toLowerCase()}` : `Add ${slot.label.toLowerCase()}`}>
                                                        {src ? (
                                                            <>
                                                                <img src={src} alt={slot.label} />
                                                                <span className="pf-photo-overlay"><UploadIcon size={13} /> Replace</span>
                                                            </>
                                                        ) : (
                                                            <span className="pf-photo-empty">
                                                                <ImageIcon size={slot.field === 'mainImage' ? 24 : 18} />
                                                                {slot.field === 'mainImage' && <span>Add main photo</span>}
                                                            </span>
                                                        )}
                                                    </div>
                                                </Upload>
                                                {newPreviews[slot.field] && (
                                                    <>
                                                        <span className="pf-photo-badge">New</span>
                                                        <button
                                                            type="button"
                                                            className="pf-photo-undo"
                                                            aria-label={`Undo new ${slot.label.toLowerCase()}`}
                                                            title="Undo"
                                                            onClick={() => undoPhoto(slot.field, field.onChange)}
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </>
                                        );
                                    }} />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="adm-card pf-publish">
                        <Form.Item label="Availability" validateStatus={errors.in_stock ? "error" : ""} help={errors.in_stock?.message}>
                            <Controller name="in_stock" control={control} render={({ field }) => (
                                <Select {...field}>
                                    <Option value={true}>In stock (shown as available)</Option>
                                    <Option value={false}>Out of stock (shows a badge)</Option>
                                </Select>
                            )} />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" size="large" block loading={isSubmitting}>
                            Save changes
                        </Button>
                    </section>
                </aside>
            </Form>
        </div>
    );
};

export default EditProduct;
