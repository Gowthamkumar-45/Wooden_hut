import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Tabs, message } from 'antd';
import {
    PictureOutlined, VideoCameraOutlined, ToolOutlined,
    PlusOutlined, ExportOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import MediaItemsPanel from './MediaItemsPanel';
import MakingVideosPanel from './MakingVideosPanel';
import { API_BASE_URL } from './galleryApi';
import { previewStore } from '../Layout/adminSession';
import './GalleryManager.css';

// One admin page for everything on the website's Gallery page (/media):
// gallery photos, gallery video files and furniture making videos.
// Replaces the old separate "Media" and "Making Video" admin pages.
const TABS = [
    {
        key: 'photo',
        label: 'Photos',
        Icon: PictureOutlined,
        button: 'Upload Photo',
        hint: 'Photos you upload here show on the Gallery page, under “Photos”.'
    },
    {
        key: 'video',
        label: 'Videos',
        Icon: VideoCameraOutlined,
        button: 'Upload Video',
        hint: 'Video files you upload here show on the Gallery page, under “Videos”.'
    },
    {
        key: 'making',
        // "Furniture " is hidden on phones so all three tabs fit.
        labelPrefix: 'Furniture ',
        label: 'Making Videos',
        Icon: ToolOutlined,
        button: 'Add Making Video',
        hint: 'YouTube videos you add here show on the Gallery page, in “Our Making Process Videos”.'
    }
];
const TAB_KEYS = TABS.map((t) => t.key);
const STORAGE_KEY = 'adminGalleryTab';

const GalleryManager = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(() => {
        const wanted = searchParams.get('tab') || localStorage.getItem(STORAGE_KEY);
        return TAB_KEYS.includes(wanted) ? wanted : 'photo';
    });

    const [mediaItems, setMediaItems] = useState([]);
    const [makingVideos, setMakingVideos] = useState([]);
    const [loadingMedia, setLoadingMedia] = useState(false);
    const [loadingMaking, setLoadingMaking] = useState(false);

    const photoPanel = useRef(null);
    const videoPanel = useRef(null);
    const makingPanel = useRef(null);
    const panels = { photo: photoPanel, video: videoPanel, making: makingPanel };

    const loadMedia = useCallback(async () => {
        setLoadingMedia(true);
        try {
            const res = await fetch(`${API_BASE_URL}/media-items/`);
            if (!res.ok) throw new Error(res.statusText);
            setMediaItems(await res.json());
        } catch (err) {
            message.error('Could not load the gallery photos and videos.');
        } finally {
            setLoadingMedia(false);
        }
    }, []);

    const loadMaking = useCallback(async () => {
        setLoadingMaking(true);
        try {
            const res = await fetch(`${API_BASE_URL}/making-videos/`);
            if (!res.ok) throw new Error(res.statusText);
            setMakingVideos(await res.json());
        } catch (err) {
            message.error('Could not load the furniture making videos.');
        } finally {
            setLoadingMaking(false);
        }
    }, []);

    useEffect(() => {
        loadMedia();
        loadMaking();
    }, [loadMedia, loadMaking]);

    const handleTabChange = (key) => {
        setActiveTab(key);
        localStorage.setItem(STORAGE_KEY, key);
        setSearchParams({ tab: key }, { replace: true });
    };

    const photos = mediaItems.filter((item) => item.media_type === 'photo');
    const videos = mediaItems.filter((item) => item.media_type === 'video');
    const counts = { photo: photos.length, video: videos.length, making: makingVideos.length };
    const current = TABS.find((t) => t.key === activeTab);

    const renderPanel = (key) => {
        if (key === 'making') {
            return <MakingVideosPanel ref={makingPanel} items={makingVideos} loading={loadingMaking} onChanged={loadMaking} />;
        }
        return (
            <MediaItemsPanel
                ref={panels[key]}
                mediaType={key}
                items={key === 'photo' ? photos : videos}
                loading={loadingMedia}
                onChanged={loadMedia}
            />
        );
    };

    return (
        <div className="gallery-manager">
            <div className="adm-toolbar">
                <p className="adm-muted gallery-intro">Everything you add here shows on the website’s Gallery page.</p>
                <div className="adm-toolbar-group gallery-actions">
                    <Button
                        size="large"
                        icon={<ExportOutlined />}
                        onClick={() => previewStore('/media')}
                    >
                        View Gallery Page
                    </Button>
                    <Button
                        type="primary"
                        size="large"
                        className="gallery-upload-btn"
                        icon={<PlusOutlined />}
                        onClick={() => panels[activeTab].current?.openAdd()}
                    >
                        {current.button}
                    </Button>
                </div>
            </div>

            <div className="adm-card gallery-card">
            <Tabs
                activeKey={activeTab}
                onChange={handleTabChange}
                className="gallery-tabs"
                items={TABS.map(({ key, label, labelPrefix, Icon, hint }) => ({
                    key,
                    label: (
                        <span className="gallery-tab-label">
                            <Icon />
                            <span>
                                {labelPrefix && <span className="gallery-tab-long">{labelPrefix}</span>}
                                {label}
                            </span>
                            <span className="gallery-tab-count">{counts[key]}</span>
                        </span>
                    ),
                    children: (
                        <>
                            <p className="gallery-tab-hint"><InfoCircleOutlined /> {hint}</p>
                            {renderPanel(key)}
                        </>
                    )
                }))}
            />
            </div>
        </div>
    );
};

export default GalleryManager;
