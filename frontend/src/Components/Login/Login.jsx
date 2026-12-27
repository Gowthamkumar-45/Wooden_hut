import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form, Input, Button, message, ConfigProvider } from 'antd';
import { Link } from 'react-router-dom';
import { ArrowLeft, Package, ShoppingCart, Image as ImageIcon, MessageCircle } from 'lucide-react';
import { SITE_CONTENT } from '../../constants/content';
import { ADMIN_ANTD_THEME } from '../Admin/Layout/adminConfig';
import './Login.css';

const PANEL_POINTS = [
    { Icon: Package, text: 'Add and edit products' },
    { Icon: ShoppingCart, text: 'Track orders for both branches' },
    { Icon: ImageIcon, text: 'Update the gallery and videos' },
    { Icon: MessageCircle, text: 'See customer enquiries and WhatsApp' },
];

// ✅ Yup Schema for Login Form
const loginSchema = yup.object().shape({
    username: yup.string().required("Username is required"),
    password: yup.string().required("Password is required")
});

const Login = () => {
    // Hook version of antd's message so it picks up the brand theme below.
    const [messageApi, messageHolder] = message.useMessage();
    const {
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: yupResolver(loginSchema),
        defaultValues: {
            username: '',
            password: ''
        }
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const onSubmit = async (data) => {
        try {
            const response = await fetch(`${SITE_CONTENT.api.base}/api/login/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: data.username,
                    password: data.password
                }),
            });

            const contentType = response.headers.get('content-type') || '';
            const result = contentType.includes('application/json')
                ? await response.json()
                : null;

            if (response.ok && result) {
                messageApi.success("Successfully logged in!");
                sessionStorage.setItem('isAuthenticated', 'true');
                sessionStorage.setItem('token', result.token);
                sessionStorage.setItem('user', JSON.stringify(result.user));

                setTimeout(() => {
                    window.location.href = '/';
                }, 500);
            } else if (response.status >= 500) {
                messageApi.error("Server is unavailable. Please try again in a few minutes.");
            } else {
                messageApi.error((result && result.error) || "Login failed. Please check your credentials.");
            }
        } catch (error) {
            console.error("Login Error:", error);
            messageApi.error("Unable to connect to service. Please try again later.");
        }
    };

    return (
        <ConfigProvider theme={ADMIN_ANTD_THEME}>
            {messageHolder}
            <div className="login-page">
                <div className="login-container">
                    {/* LEFT: brand panel */}
                    <aside className="login-brand-panel">
                        <div className="login-brand">
                            <span className="login-logo-tile">
                                <img src={SITE_CONTENT.logo.header} alt="" />
                            </span>
                            <span className="login-brand-text">
                                <strong>{SITE_CONTENT.brand.name}</strong>
                                <small>Admin Panel</small>
                            </span>
                        </div>

                        <div className="login-brand-body">
                            <h2>Everything for the website, in one place.</h2>
                            <ul className="login-points">
                                {PANEL_POINTS.map(({ Icon, text }) => (
                                    <li key={text}><Icon size={17} /> {text}</li>
                                ))}
                            </ul>
                        </div>
                    </aside>

                    {/* RIGHT: sign-in form */}
                    <section className="login-form-section">
                        <div className="login-header">
                            <span className="login-eyebrow">Staff sign-in</span>
                            <h1 className="login-title">Welcome back</h1>
                            <p className="login-subtitle">Sign in with the username and password your admin gave you.</p>
                        </div>

                        <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className="login-form" requiredMark={false}>
                            <Form.Item
                                label="Username"
                                validateStatus={errors.username ? "error" : ""}
                                help={errors.username?.message}
                            >
                                <Controller
                                    name="username"
                                    control={control}
                                    render={({ field }) => (
                                        <Input {...field} placeholder="Enter your username" size="large" autoComplete="username" />
                                    )}
                                />
                            </Form.Item>

                            <Form.Item
                                label="Password"
                                validateStatus={errors.password ? "error" : ""}
                                help={errors.password?.message}
                            >
                                <Controller
                                    name="password"
                                    control={control}
                                    render={({ field }) => (
                                        <Input.Password {...field} placeholder="Enter your password" size="large" autoComplete="current-password" />
                                    )}
                                />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                size="large"
                                block
                                className="login-submit-btn"
                                loading={isSubmitting}
                            >
                                Sign in
                            </Button>

                            <p className="login-help">
                                Forgot your password? Ask the main admin to reset it from <strong>Users</strong> in the admin panel.
                            </p>
                        </Form>

                        <Link to="/" className="login-back-link">
                            <ArrowLeft size={15} /> Back to website
                        </Link>
                    </section>
                </div>
            </div>
        </ConfigProvider>
    );
};

export default Login;
