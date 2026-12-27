import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Table, Button, Modal, Form, Input, Space, message, Tag, Upload } from 'antd';
import { EditOutlined, DeleteOutlined, PlaySquareOutlined, FileImageOutlined } from '@ant-design/icons';
import { API_BASE_URL, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, readError } from './galleryApi';

// Furniture making videos (YouTube links). They show in the "Our Making
// Process Videos" section at the bottom of the website's Gallery page.
// The page header's button calls openAdd() through the ref.
const MakingVideosPanel = forwardRef(({ items, loading, onChanged }, ref) => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVideo, setEditingVideo] = useState(null);
    const [thumbFileList, setThumbFileList] = useState([]);
    const [saving, setSaving] = useState(false);

    const openAdd = () => {
        setEditingVideo(null);
        setThumbFileList([]);
        form.resetFields();
        setIsModalOpen(true);
    };

    const openEdit = (record) => {
        setEditingVideo(record);
        setThumbFileList([]);
        form.setFieldsValue({ title: record.title, description: record.description, youtube_url: record.youtube_url });
        setIsModalOpen(true);
    };

    useImperativeHandle(ref, () => ({ openAdd }));

    const closeModal = () => {
        if (!saving) setIsModalOpen(false);
    };

    const handleSave = async (values) => {
        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('description', values.description);
        formData.append('youtube_url', values.youtube_url || '');
        if (thumbFileList[0]?.originFileObj) {
            formData.append('thumbnail', thumbFileList[0].originFileObj);
        }

        const url = editingVideo
            ? `${API_BASE_URL}/making-videos/${editingVideo.id}/`
            : `${API_BASE_URL}/making-videos/`;

        setSaving(true);
        try {
            const res = await fetch(url, {
                method: editingVideo ? 'PATCH' : 'POST',
                headers: { 'Authorization': `Token ${sessionStorage.getItem('token')}` },
                body: formData
            });
            if (res.ok) {
                message.success(editingVideo
                    ? 'Video updated.'
                    : 'Video added. It now shows on the Gallery page.');
                setIsModalOpen(false);
                setEditingVideo(null);
                setThumbFileList([]);
                form.resetFields();
                onChanged();
            } else if (res.status === 400) {
                const errData = await res.clone().json().catch(() => ({}));
                if (errData.youtube_url) {
                    message.error('Please enter a valid YouTube link.');
                } else {
                    message.error(await readError(res, 'Could not save the video. Please check the details.'));
                }
            } else {
                message.error(await readError(res, 'Could not save the video. Please try again.'));
            }
        } catch (err) {
            message.error('Network error. Please check your internet and try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Delete this video?',
            content: 'It will be removed from the Gallery page.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/making-videos/${record.id}/`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Token ${sessionStorage.getItem('token')}` }
                    });
                    if (res.ok) {
                        message.success('Video deleted.');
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
                    {record.thumbnail ? (
                        <img src={record.thumbnail} alt={record.title} />
                    ) : (
                        <div className="gallery-thumb-empty"><PlaySquareOutlined /></div>
                    )}
                    <PlaySquareOutlined className="gallery-thumb-play" />
                </div>
            )
        },
        {
            title: 'Video Details',
            key: 'details',
            render: (_, record) => (
                <div className="gallery-details">
                    <div className="gallery-details-title">{record.title}</div>
                    {record.description && <div className="gallery-details-desc">{record.description}</div>}
                </div>
            )
        },
        {
            title: 'Video Source',
            key: 'video_source',
            render: (_, record) => (
                record.youtube_url ? (
                    <a href={record.youtube_url} target="_blank" rel="noreferrer" className="gallery-yt-link">
                        <PlaySquareOutlined /> YouTube Link
                    </a>
                ) : (
                    <span className="gallery-muted">No Link Available</span>
                )
            )
        },
        {
            title: 'Posted On',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (text) => <Tag color="purple">{new Date(text).toLocaleDateString()}</Tag>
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
                pagination={{ pageSize: 10 }}
                className="gallery-table"
                scroll={{ x: 'max-content' }}
                locale={{ emptyText: 'No furniture making videos yet. Use "Add Making Video" to add one.' }}
            />

            <Modal
                title={editingVideo ? 'Edit Making Video' : 'Add Furniture Making Video'}
                open={isModalOpen}
                onCancel={closeModal}
                footer={null}
                centered
                width={500}
                forceRender
            >
                <Form form={form} name="gallery_making" layout="vertical" onFinish={handleSave} className="gallery-form">
                    <Form.Item name="title" label="Video Title" rules={[{ required: true, message: 'Give your video a title' }]}>
                        <Input placeholder="E.g. Handcrafting our Teak Sofa" />
                    </Form.Item>

                    <Form.Item name="description" label="Process Description" rules={[{ required: true, message: 'Add a short description' }]}>
                        <Input.TextArea rows={2} placeholder="Describe the crafting stages..." />
                    </Form.Item>

                    <Form.Item
                        name="youtube_url"
                        label="YouTube Video Link"
                        extra="Paste the full YouTube URL (e.g., https://www.youtube.com/watch?v=...)"
                        rules={[
                            { required: true, message: 'YouTube Link is required' },
                            { type: 'url', message: 'Please enter a valid URL' }
                        ]}
                    >
                        <Input prefix={<PlaySquareOutlined style={{ color: '#ff0000' }} />} placeholder="https://www.youtube.com/watch?v=..." />
                    </Form.Item>

                    <Form.Item
                        label="Custom Thumbnail (Optional)"
                        extra={editingVideo?.thumbnail
                            ? `Leave empty to keep the current picture. Max ${MAX_UPLOAD_LABEL}.`
                            : `If left blank, the site will use a default workshop image. Max ${MAX_UPLOAD_LABEL}.`}
                    >
                        <Upload
                            listType="picture-card"
                            maxCount={1}
                            accept="image/*"
                            beforeUpload={(file) => {
                                if (file.size > MAX_UPLOAD_BYTES) {
                                    message.error(`This picture is too big. The maximum is ${MAX_UPLOAD_LABEL}.`);
                                    return Upload.LIST_IGNORE;
                                }
                                return false;
                            }}
                            fileList={thumbFileList}
                            onChange={(info) => setThumbFileList(info.fileList)}
                        >
                            {thumbFileList.length < 1 && (
                                <div>
                                    <FileImageOutlined />
                                    <div style={{ marginTop: 8 }}>Thumbnail</div>
                                </div>
                            )}
                        </Upload>
                    </Form.Item>

                    <div className="gallery-form-actions">
                        <Space size="large">
                            <Button onClick={closeModal} disabled={saving} className="gallery-cancel-btn">Cancel</Button>
                            <Button type="primary" htmlType="submit" loading={saving} className="gallery-submit-btn">
                                {editingVideo ? 'Update Content' : 'Start Upload'}
                            </Button>
                        </Space>
                    </div>
                </Form>
            </Modal>
        </>
    );
});

export default MakingVideosPanel;
