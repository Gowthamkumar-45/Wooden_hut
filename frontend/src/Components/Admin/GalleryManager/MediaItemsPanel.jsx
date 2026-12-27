import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Table, Button, Modal, Form, Input, Space, message, Tag, Upload } from 'antd';
import { EditOutlined, DeleteOutlined, PlaySquareOutlined, UploadOutlined } from '@ant-design/icons';
import { SITE_CONTENT } from '../../../constants/content';
import { API_BASE_URL, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, readError } from './galleryApi';

const getFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const base = SITE_CONTENT.api.base.endsWith('/') ? SITE_CONTENT.api.base.slice(0, -1) : SITE_CONTENT.api.base;
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

// Older uploads live on Cloudinary; build the right preview/poster URL for them.
const transformCloudinary = (url, transformations, mediaType, isPoster = false) => {
    if (!url || !url.includes('res.cloudinary.com')) return url;
    let newUrl = mediaType === 'video'
        ? url.replace('/image/upload/', '/video/upload/')
        : url.replace('/video/upload/', '/image/upload/');
    newUrl = newUrl.replace('/upload/', `/upload/${transformations}/`);
    const hasExt = /\.(mp4|webm|ogg|mov|webp|jpg|jpeg|png|gif|avif)$/i.test(newUrl);
    if (isPoster) return hasExt ? newUrl.replace(/\.[^/.]+$/, '.jpg') : `${newUrl}.jpg`;
    if (!hasExt) return `${newUrl}.${mediaType === 'video' ? 'mp4' : 'webp'}`;
    return newUrl;
};

const getPosterUrl = (record) => {
    const url = getFileUrl(record.file);
    if (!url) return 'https://via.placeholder.com/120x80?text=No+Media';
    if (record.media_type === 'video' && url.includes('res.cloudinary.com')) {
        return transformCloudinary(url, 'f_auto,q_auto,so_0,w_400,c_limit', 'video', true);
    }
    return url;
};

const getVideoPreviewUrl = (record) => {
    const url = getFileUrl(record.file);
    if (url.includes('res.cloudinary.com')) {
        return transformCloudinary(url, 'e_preview:duration_5.0,f_auto,q_auto', 'video');
    }
    return url;
};

// Gallery photos (mediaType "photo") or gallery video files (mediaType
// "video"). Both are MediaItems and show in the website's Gallery page grid.
// The page header's upload button calls openAdd() through the ref.
const MediaItemsPanel = forwardRef(({ mediaType, items, loading, onChanged }, ref) => {
    const isPhoto = mediaType === 'photo';
    const noun = isPhoto ? 'Photo' : 'Video';
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [saving, setSaving] = useState(false);

    const openAdd = () => {
        setEditingItem(null);
        setFileList([]);
        form.resetFields();
        setIsModalOpen(true);
    };

    const openEdit = (record) => {
        setEditingItem(record);
        setFileList([]);
        form.setFieldsValue({ title: record.title, description: record.description });
        setIsModalOpen(true);
    };

    useImperativeHandle(ref, () => ({ openAdd }));

    const closeModal = () => {
        if (!saving) setIsModalOpen(false);
    };

    const handleSave = async (values) => {
        const file = fileList[0]?.originFileObj;
        if (!file && !editingItem) {
            message.error(`Please select a ${isPhoto ? 'photo' : 'video'} file to upload`);
            return;
        }

        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('description', values.description || '');
        formData.append('media_type', mediaType);
        if (file) formData.append('file', file);

        const url = editingItem
            ? `${API_BASE_URL}/media-items/${editingItem.id}/`
            : `${API_BASE_URL}/media-items/`;

        setSaving(true);
        try {
            const res = await fetch(url, {
                method: editingItem ? 'PATCH' : 'POST',
                headers: { 'Authorization': `Token ${sessionStorage.getItem('token')}` },
                body: formData
            });
            if (res.ok) {
                message.success(editingItem
                    ? `${noun} updated.`
                    : `${noun} uploaded. It now shows on the Gallery page.`);
                setIsModalOpen(false);
                setEditingItem(null);
                setFileList([]);
                form.resetFields();
                onChanged();
            } else {
                message.error(await readError(res, `Could not save the ${noun.toLowerCase()}. Please try again.`));
            }
        } catch (err) {
            message.error('Network error. Please check your internet and try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: `Delete this ${noun.toLowerCase()}?`,
            content: 'It will be removed from the Gallery page and deleted permanently.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/media-items/${record.id}/`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Token ${sessionStorage.getItem('token')}` }
                    });
                    if (res.ok) {
                        message.success(`${noun} deleted.`);
                        onChanged();
                    } else {
                        message.error(await readError(res, 'Delete failed. Please try again.'));
                    }
                } catch (err) {
                    message.error('Delete failed. Please check your internet and try again.');
                }
            }
        });
    };

    const columns = [
        {
            title: 'Preview',
            key: 'preview',
            width: 150,
            render: (_, record) => (
                <div className="gallery-thumb">
                    {record.media_type === 'video' ? (
                        <video
                            key={getVideoPreviewUrl(record)}
                            src={getVideoPreviewUrl(record)}
                            poster={getPosterUrl(record)}
                            muted
                            loop
                            autoPlay
                            playsInline
                        />
                    ) : (
                        <img src={getPosterUrl(record)} alt={record.title} />
                    )}
                    {record.media_type === 'video' && (
                        <span className="gallery-thumb-badge"><PlaySquareOutlined /></span>
                    )}
                </div>
            )
        },
        {
            title: `${noun} Details`,
            key: 'details',
            render: (_, record) => (
                <div className="gallery-details">
                    <div className="gallery-details-title">{record.title}</div>
                    {record.description && <div className="gallery-details-desc">{record.description}</div>}
                </div>
            )
        },
        {
            title: 'File',
            key: 'file',
            render: (_, record) => (
                <a
                    href={transformCloudinary(getFileUrl(record.file), 'f_auto,q_auto', record.media_type)}
                    target="_blank"
                    rel="noreferrer"
                    className="gallery-file-link"
                >
                    View Original File
                </a>
            )
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (text) => <Tag color="gold">{new Date(text).toLocaleDateString()}</Tag>
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button icon={<EditOutlined />} size="small" onClick={() => openEdit(record)}>Edit</Button>
                    <Button danger icon={<DeleteOutlined />} size="small" onClick={() => handleDelete(record)}>Delete</Button>
                </Space>
            )
        }
    ];

    return (
        <>
            <Table
                columns={columns}
                dataSource={items}
                rowKey="id"
                loading={loading}
                className="gallery-table"
                scroll={{ x: 'max-content' }}
                locale={{ emptyText: `No ${isPhoto ? 'photos' : 'videos'} yet. Use "Upload ${noun}" to add one.` }}
            />

            <Modal
                title={editingItem ? `Edit ${noun} Details` : `Upload ${noun}`}
                open={isModalOpen}
                onCancel={closeModal}
                footer={null}
                centered
                width={500}
                forceRender
            >
                <Form form={form} name={`gallery_${mediaType}`} layout="vertical" onFinish={handleSave} className="gallery-form">
                    <Form.Item name="title" label={`${noun} Title`} rules={[{ required: true, message: `Give the ${noun.toLowerCase()} a title` }]}>
                        <Input placeholder={isPhoto ? 'E.g. Teak wood sofa set' : 'E.g. Our showroom walkthrough'} />
                    </Form.Item>

                    <Form.Item name="description" label="Short Description">
                        <Input.TextArea rows={3} placeholder="Add a line about it (optional)" />
                    </Form.Item>

                    <Form.Item
                        label={`Select ${isPhoto ? 'Photo' : 'Video'} File`}
                        required={!editingItem}
                        extra={editingItem
                            ? `Leave empty to keep the current file. Max ${MAX_UPLOAD_LABEL}.`
                            : `Max ${MAX_UPLOAD_LABEL}.`}
                    >
                        <Upload
                            listType="picture"
                            maxCount={1}
                            accept={isPhoto ? 'image/*' : 'video/*'}
                            beforeUpload={(file) => {
                                if (file.size > MAX_UPLOAD_BYTES) {
                                    message.error(`This file is too big. The maximum is ${MAX_UPLOAD_LABEL}.`);
                                    return Upload.LIST_IGNORE;
                                }
                                return false;
                            }}
                            fileList={fileList}
                            onChange={(info) => setFileList(info.fileList)}
                        >
                            <Button icon={<UploadOutlined />}>Select File</Button>
                        </Upload>
                    </Form.Item>

                    <div className="gallery-form-actions">
                        <Space size="large">
                            <Button onClick={closeModal} disabled={saving} className="gallery-cancel-btn">Cancel</Button>
                            <Button type="primary" htmlType="submit" loading={saving} className="gallery-submit-btn">
                                {editingItem ? 'Save Changes' : 'Start Upload'}
                            </Button>
                        </Space>
                    </div>
                </Form>
            </Modal>
        </>
    );
});

export default MediaItemsPanel;
