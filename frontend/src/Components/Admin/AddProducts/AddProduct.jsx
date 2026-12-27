import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Upload,
    Info,
    Box,
    Image as ImageIcon
} from 'lucide-react';
import { SITE_CONTENT } from '../../../constants/content';

const productSchema = yup.object().shape({
    name: yup.string().required("Product name is required"),
    category: yup.string().required("Category is required"),
    subCategory: yup.string().required("Sub-category is required"),
    description: yup.string().min(20, "Description should be at least 20 characters").required(),
    material: yup.string().required("Material is required"),
    color: yup.string().required("Color is required"),
    dimensions: yup.string().required("Dimensions are required"),
    storage: yup.string().nullable(),
    in_stock: yup.boolean().default(true)
});

const PHOTO_SLOTS = [
    { key: 'main', label: 'Main photo' },
    { key: 'g1', label: 'Extra photo 1' },
    { key: 'g2', label: 'Extra photo 2' },
    { key: 'g3', label: 'Extra photo 3' },
    { key: 'g4', label: 'Extra photo 4' },
];

const AddProduct = () => {
    const navigate = useNavigate();
    const { register, handleSubmit, watch, setValue, getValues, formState: { errors, isSubmitting }, reset } = useForm({
        resolver: yupResolver(productSchema),
        defaultValues: { in_stock: true }
    });

    const [categories, setCategories] = useState([]);
    const [subCategoriesList, setSubCategoriesList] = useState([]);
    const [previews, setPreviews] = useState({ main: null, g1: null, g2: null, g3: null, g4: null });

    const selectedCategoryId = watch("category");

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(`${SITE_CONTENT.api.base}/api/categories/`);
                if (response.ok) {
                    const data = await response.json();
                    setCategories(data);
                }
            } catch (err) {
                console.error("Failed to fetch categories:", err);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (selectedCategoryId) {
            const cat = categories.find(c => c.id.toString() === selectedCategoryId);
            const subs = cat ? cat.subcategories : [];
            setSubCategoriesList(subs);

            // If the currently selected sub-category doesn't belong to the newly
            // chosen category, clear it — otherwise a stale sub-category from the
            // previous category could be submitted with the new category.
            const currentSub = getValues('subCategory');
            if (currentSub && !subs.some(s => s.id.toString() === currentSub)) {
                setValue('subCategory', '');
            }
        } else {
            setSubCategoriesList([]);
            setValue('subCategory', '');
        }
    }, [selectedCategoryId, categories, getValues, setValue]);

    const handleImageChange = (e, key) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviews(prev => ({ ...prev, [key]: url }));
            setValue(key, file);
        }
    };

    const onSubmit = async (data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (!['main', 'g1', 'g2', 'g3', 'g4'].includes(key)) {
                formData.append(key === 'subCategory' ? 'sub_category' : key, data[key]);
            }
        });

        if (data.main) formData.append('main_image', data.main);
        if (data.g1) formData.append('image2', data.g1);
        if (data.g2) formData.append('image3', data.g2);
        if (data.g3) formData.append('image4', data.g3);
        if (data.g4) formData.append('image5', data.g4);

        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch(`${SITE_CONTENT.api.base}/api/products/`, {
                method: 'POST',
                headers: { 'Authorization': `Token ${token}` },
                body: formData
            });

            if (response.ok) {
                message.success("Product published to showroom!");
                reset();
                setPreviews({ main: null, g1: null, g2: null, g3: null, g4: null });
                navigate('/admin/products');
            } else {
                message.error("Creation failed. Please check inputs.");
            }
        } catch (error) {
            message.error("Network error.");
        }
    };

    const req = <span className="pf-req" aria-hidden="true">*</span>;

    return (
        <div className="product-form-page add-product-page">
            <Link to="/admin/products" className="adm-back-link">
                <ArrowLeft size={16} /> Back to products
            </Link>

            <form onSubmit={handleSubmit(onSubmit)} className="pf-layout">
                <div className="pf-main">
                    <section className="adm-card">
                        <h3 className="adm-card-title"><Info size={18} /> Basic information</h3>
                        <div className="pf-grid">
                            <div className="input-group pf-full">
                                <label htmlFor="pf-name">Product name {req}</label>
                                <input id="pf-name" {...register("name")} className={`modern-input ${errors.name ? 'error' : ''}`} placeholder="E.g. Heritage King Size Bed" />
                                {errors.name && <span className="error-msg">{errors.name.message}</span>}
                            </div>

                            <div className="input-group">
                                <label htmlFor="pf-category">Category {req}</label>
                                <select id="pf-category" {...register("category")} className="modern-input">
                                    <option value="">Select category</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>

                            <div className="input-group">
                                <label htmlFor="pf-sub">Sub-category {req}</label>
                                <select id="pf-sub" {...register("subCategory")} className="modern-input" disabled={!selectedCategoryId}>
                                    <option value="">{selectedCategoryId ? 'Select sub-category' : 'Choose a category first'}</option>
                                    {subCategoriesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>

                            <div className="input-group pf-full">
                                <label htmlFor="pf-desc">Description {req}</label>
                                <textarea id="pf-desc" {...register("description")} className="modern-input" rows={5} placeholder="Describe the wood quality, design and comfort…"></textarea>
                                {errors.description && <span className="error-msg">{errors.description.message}</span>}
                            </div>
                        </div>
                    </section>

                    <section className="adm-card">
                        <h3 className="adm-card-title"><Box size={18} /> Specifications</h3>
                        <div className="pf-grid">
                            <div className="input-group">
                                <label htmlFor="pf-material">Material {req}</label>
                                <input id="pf-material" {...register("material")} className="modern-input" placeholder="E.g. A Grade Teakwood" />
                            </div>

                            <div className="input-group">
                                <label htmlFor="pf-color">Colour / finish {req}</label>
                                <input id="pf-color" {...register("color")} className="modern-input" placeholder="E.g. Walnut Finish" />
                            </div>

                            <div className="input-group">
                                <label htmlFor="pf-dim">Dimensions {req}</label>
                                <input id="pf-dim" {...register("dimensions")} className="modern-input" placeholder="E.g. 78L x 72W x 42H inches" />
                            </div>

                            <div className="input-group">
                                <label htmlFor="pf-storage">Storage details</label>
                                <input id="pf-storage" {...register("storage")} className="modern-input" placeholder="E.g. Box storage with hydraulic lift" />
                            </div>
                        </div>
                    </section>
                </div>

                <aside className="pf-side">
                    <section className="adm-card">
                        <h3 className="adm-card-title"><ImageIcon size={18} /> Photos</h3>
                        <p className="pf-hint">The main photo shows on product cards. Add up to 4 more for the product page. <strong>.webp files only.</strong></p>

                        <div className="pf-photos">
                            {PHOTO_SLOTS.map(({ key, label }) => (
                                <div key={key} className={`pf-photo ${key === 'main' ? 'pf-photo-main' : ''}`}>
                                    <label className={`pf-photo-box ${previews[key] ? 'has-image' : ''}`} title={label}>
                                        <input
                                            type="file"
                                            className="pf-file-input"
                                            accept=".webp"
                                            aria-label={label}
                                            onChange={(e) => handleImageChange(e, key)}
                                        />
                                        {previews[key] ? (
                                            <>
                                                <img src={previews[key]} alt={label} />
                                                <span className="pf-photo-overlay"><Upload size={13} /> Change</span>
                                            </>
                                        ) : key === 'main' ? (
                                            <span className="pf-photo-empty">
                                                <Upload size={24} />
                                                <span>Upload main photo</span>
                                                Click to choose a .webp file
                                            </span>
                                        ) : (
                                            <span className="pf-photo-empty"><ImageIcon size={18} /></span>
                                        )}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="adm-card pf-publish">
                        <div className="input-group">
                            <label htmlFor="pf-stock">Availability</label>
                            <select id="pf-stock" {...register("in_stock")} className="modern-input">
                                <option value={true}>In stock (ready to order)</option>
                                <option value={false}>Out of stock</option>
                            </select>
                        </div>
                        <button type="submit" className="btn-primary pf-submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Uploading…' : 'Publish product'}
                        </button>
                    </section>
                </aside>
            </form>
        </div>
    );
};

export default AddProduct;
