--
-- PostgreSQL database dump
--

\restrict X6BafytrpujRPD4YsXTB5LLDqZXwQLkGGSPgboW3wH9Q601GOspwfGPTn1L0wpH

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Account; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Account" (
    "accountId" integer NOT NULL,
    "fullName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    "passwordHash" character varying(255) NOT NULL,
    phone character varying(20),
    gender character varying(10),
    "dateOfBirth" date,
    "avatarUrl" character varying(500),
    status character varying(50) DEFAULT 'active'::character varying,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    address text,
    role character varying(50) DEFAULT 'customer'::character varying
);


ALTER TABLE public."Account" OWNER TO postgres;

--
-- Name: Account_accountId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Account_accountId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Account_accountId_seq" OWNER TO postgres;

--
-- Name: Account_accountId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Account_accountId_seq" OWNED BY public."Account"."accountId";


--
-- Name: Brand; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Brand" (
    "brandId" integer NOT NULL,
    "brandName" character varying(255) NOT NULL,
    description text,
    "logoUrl" character varying(500),
    logo_url character varying(500)
);


ALTER TABLE public."Brand" OWNER TO postgres;

--
-- Name: Brand_brandId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Brand_brandId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Brand_brandId_seq" OWNER TO postgres;

--
-- Name: Brand_brandId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Brand_brandId_seq" OWNED BY public."Brand"."brandId";


--
-- Name: Cart; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Cart" (
    "cartId" integer NOT NULL,
    "accountId" integer NOT NULL,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp(6) without time zone,
    updated_at timestamp(6) without time zone
);


ALTER TABLE public."Cart" OWNER TO postgres;

--
-- Name: CartItem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CartItem" (
    "cartItemId" integer NOT NULL,
    "cartId" integer NOT NULL,
    "variantId" integer NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    "addedAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    added_at timestamp(6) without time zone
);


ALTER TABLE public."CartItem" OWNER TO postgres;

--
-- Name: CartItem_cartItemId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."CartItem_cartItemId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."CartItem_cartItemId_seq" OWNER TO postgres;

--
-- Name: CartItem_cartItemId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."CartItem_cartItemId_seq" OWNED BY public."CartItem"."cartItemId";


--
-- Name: Cart_cartId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Cart_cartId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Cart_cartId_seq" OWNER TO postgres;

--
-- Name: Cart_cartId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Cart_cartId_seq" OWNED BY public."Cart"."cartId";


--
-- Name: Category; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Category" (
    "categoryId" integer NOT NULL,
    "categoryName" character varying(255) NOT NULL,
    description text
);


ALTER TABLE public."Category" OWNER TO postgres;

--
-- Name: Category_categoryId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Category_categoryId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Category_categoryId_seq" OWNER TO postgres;

--
-- Name: Category_categoryId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Category_categoryId_seq" OWNED BY public."Category"."categoryId";


--
-- Name: Inventory; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Inventory" (
    "inventoryId" integer NOT NULL,
    "variantId" integer NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    "lastUpdated" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    last_updated timestamp(6) without time zone
);


ALTER TABLE public."Inventory" OWNER TO postgres;

--
-- Name: Inventory_inventoryId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Inventory_inventoryId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Inventory_inventoryId_seq" OWNER TO postgres;

--
-- Name: Inventory_inventoryId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Inventory_inventoryId_seq" OWNED BY public."Inventory"."inventoryId";


--
-- Name: Notification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Notification" (
    "notificationId" integer NOT NULL,
    "accountId" integer NOT NULL,
    title character varying(255),
    message text,
    type character varying(50),
    "isRead" boolean DEFAULT false,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp(6) without time zone,
    is_read smallint
);


ALTER TABLE public."Notification" OWNER TO postgres;

--
-- Name: Notification_notificationId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Notification_notificationId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Notification_notificationId_seq" OWNER TO postgres;

--
-- Name: Notification_notificationId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Notification_notificationId_seq" OWNED BY public."Notification"."notificationId";


--
-- Name: OTPToken; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."OTPToken" (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    expirationtime timestamp(6) without time zone NOT NULL,
    otpcode character varying(10) NOT NULL,
    type character varying(50) NOT NULL
);


ALTER TABLE public."OTPToken" OWNER TO postgres;

--
-- Name: OTPToken_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."OTPToken" ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."OTPToken_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Order; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Order" (
    "orderId" integer NOT NULL,
    "accountId" integer NOT NULL,
    "voucherId" integer,
    "orderCode" character varying(100) NOT NULL,
    "shippingFee" numeric(15,2) DEFAULT 0,
    "orderStatus" character varying(50) DEFAULT 'pending'::character varying,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp(6) without time zone,
    order_status character varying(50),
    shipping_fee numeric(15,2)
);


ALTER TABLE public."Order" OWNER TO postgres;

--
-- Name: OrderItem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."OrderItem" (
    "orderItemId" integer NOT NULL,
    "orderId" integer NOT NULL,
    "variantId" integer NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    "addedAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    added_at timestamp(6) without time zone
);


ALTER TABLE public."OrderItem" OWNER TO postgres;

--
-- Name: OrderItem_orderItemId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."OrderItem_orderItemId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."OrderItem_orderItemId_seq" OWNER TO postgres;

--
-- Name: OrderItem_orderItemId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."OrderItem_orderItemId_seq" OWNED BY public."OrderItem"."orderItemId";


--
-- Name: Order_orderId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Order_orderId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Order_orderId_seq" OWNER TO postgres;

--
-- Name: Order_orderId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Order_orderId_seq" OWNED BY public."Order"."orderId";


--
-- Name: Payment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Payment" (
    "paymentId" integer NOT NULL,
    "orderId" integer NOT NULL,
    "paymentMethodId" integer NOT NULL,
    "transactionCode" character varying(200),
    amount numeric(15,2) NOT NULL,
    "paymentStatus" character varying(50) DEFAULT 'pending'::character varying,
    "paidAt" timestamp without time zone,
    paid_at timestamp(6) without time zone,
    payment_status character varying(50),
    transaction_code character varying(200)
);


ALTER TABLE public."Payment" OWNER TO postgres;

--
-- Name: PaymentMethod; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PaymentMethod" (
    "paymentMethodId" integer NOT NULL,
    "methodName" character varying(100) NOT NULL,
    "providerName" character varying(100),
    description text,
    provider_name character varying(100)
);


ALTER TABLE public."PaymentMethod" OWNER TO postgres;

--
-- Name: PaymentMethod_paymentMethodId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."PaymentMethod_paymentMethodId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."PaymentMethod_paymentMethodId_seq" OWNER TO postgres;

--
-- Name: PaymentMethod_paymentMethodId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."PaymentMethod_paymentMethodId_seq" OWNED BY public."PaymentMethod"."paymentMethodId";


--
-- Name: Payment_paymentId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Payment_paymentId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Payment_paymentId_seq" OWNER TO postgres;

--
-- Name: Payment_paymentId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Payment_paymentId_seq" OWNED BY public."Payment"."paymentId";


--
-- Name: Product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Product" (
    "productId" integer NOT NULL,
    "categoryId" integer NOT NULL,
    "brandId" integer NOT NULL,
    "productName" character varying(255) NOT NULL,
    description text,
    status character varying(50) DEFAULT 'active'::character varying,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp(6) without time zone,
    updated_at timestamp(6) without time zone
);


ALTER TABLE public."Product" OWNER TO postgres;

--
-- Name: ProductImage; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProductImage" (
    "imageId" integer NOT NULL,
    "productId" integer NOT NULL,
    "imageUrl" character varying(500) NOT NULL,
    "altText" character varying(255),
    "isThumbnail" boolean DEFAULT false,
    alt_text character varying(255),
    is_thumbnail smallint
);


ALTER TABLE public."ProductImage" OWNER TO postgres;

--
-- Name: ProductImage_imageId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."ProductImage_imageId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."ProductImage_imageId_seq" OWNER TO postgres;

--
-- Name: ProductImage_imageId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."ProductImage_imageId_seq" OWNED BY public."ProductImage"."imageId";


--
-- Name: ProductVariant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProductVariant" (
    "variantId" integer NOT NULL,
    "productId" integer NOT NULL,
    sku character varying(100),
    size character varying(50),
    color character varying(50),
    price numeric(15,2) NOT NULL,
    weight numeric(10,2),
    status character varying(50) DEFAULT 'active'::character varying
);


ALTER TABLE public."ProductVariant" OWNER TO postgres;

--
-- Name: ProductVariant_variantId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."ProductVariant_variantId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."ProductVariant_variantId_seq" OWNER TO postgres;

--
-- Name: ProductVariant_variantId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."ProductVariant_variantId_seq" OWNED BY public."ProductVariant"."variantId";


--
-- Name: Product_productId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Product_productId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Product_productId_seq" OWNER TO postgres;

--
-- Name: Product_productId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Product_productId_seq" OWNED BY public."Product"."productId";


--
-- Name: Review; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Review" (
    "reviewId" integer NOT NULL,
    "accountId" integer NOT NULL,
    "productId" integer NOT NULL,
    rating smallint NOT NULL,
    comment text,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp(6) without time zone,
    CONSTRAINT "Review_rating_check" CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public."Review" OWNER TO postgres;

--
-- Name: Review_reviewId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Review_reviewId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Review_reviewId_seq" OWNER TO postgres;

--
-- Name: Review_reviewId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Review_reviewId_seq" OWNED BY public."Review"."reviewId";


--
-- Name: SecurityLog; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SecurityLog" (
    "logId" integer NOT NULL,
    action character varying(100),
    details text,
    email character varying(255),
    "ipAddress" character varying(50),
    "timestamp" timestamp(6) without time zone
);


ALTER TABLE public."SecurityLog" OWNER TO postgres;

--
-- Name: SecurityLog_logId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."SecurityLog" ALTER COLUMN "logId" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."SecurityLog_logId_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Shipment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Shipment" (
    "shipmentId" integer NOT NULL,
    "orderId" integer NOT NULL,
    "trackingCode" character varying(200),
    "shipmentStatus" character varying(50) DEFAULT 'pending'::character varying,
    "shippedAt" timestamp without time zone,
    "deliveredAt" timestamp without time zone,
    delivered_at timestamp(6) without time zone,
    shipment_status character varying(50),
    shipped_at timestamp(6) without time zone,
    tracking_code character varying(200)
);


ALTER TABLE public."Shipment" OWNER TO postgres;

--
-- Name: Shipment_shipmentId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Shipment_shipmentId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Shipment_shipmentId_seq" OWNER TO postgres;

--
-- Name: Shipment_shipmentId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Shipment_shipmentId_seq" OWNED BY public."Shipment"."shipmentId";


--
-- Name: UserVoucher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."UserVoucher" (
    "userVoucherId" integer NOT NULL,
    "accountId" integer NOT NULL,
    "voucherId" integer NOT NULL,
    "usedAt" timestamp without time zone,
    status character varying(50) DEFAULT 'available'::character varying,
    used_at timestamp(6) without time zone
);


ALTER TABLE public."UserVoucher" OWNER TO postgres;

--
-- Name: UserVoucher_userVoucherId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."UserVoucher_userVoucherId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."UserVoucher_userVoucherId_seq" OWNER TO postgres;

--
-- Name: UserVoucher_userVoucherId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."UserVoucher_userVoucherId_seq" OWNED BY public."UserVoucher"."userVoucherId";


--
-- Name: Voucher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Voucher" (
    "voucherId" integer NOT NULL,
    "voucherCode" character varying(100) NOT NULL,
    "voucherName" character varying(255),
    "discountType" character varying(50) NOT NULL,
    "discountValue" numeric(15,2) NOT NULL,
    "minOrderValue" numeric(15,2) DEFAULT 0,
    "maxDiscount" numeric(15,2),
    "startDate" timestamp without time zone,
    "endDate" timestamp without time zone,
    "usageLimit" integer,
    "usedCount" integer DEFAULT 0,
    status character varying(50) DEFAULT 'active'::character varying,
    end_date timestamp(6) without time zone,
    max_discount numeric(15,2),
    min_order_value numeric(15,2),
    start_date timestamp(6) without time zone,
    usage_limit integer,
    used_count integer,
    voucher_name character varying(255)
);


ALTER TABLE public."Voucher" OWNER TO postgres;

--
-- Name: Voucher_voucherId_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Voucher_voucherId_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Voucher_voucherId_seq" OWNER TO postgres;

--
-- Name: Voucher_voucherId_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Voucher_voucherId_seq" OWNED BY public."Voucher"."voucherId";


--
-- Name: account; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.account (
    accountid integer NOT NULL,
    address text,
    avatar_url character varying(500),
    created_at timestamp(6) without time zone,
    date_of_birth date,
    email character varying(255) NOT NULL,
    full_name character varying(255) NOT NULL,
    gender character varying(10),
    password_hash character varying(255) NOT NULL,
    phone character varying(20),
    role character varying(50),
    status character varying(50),
    updated_at timestamp(6) without time zone,
    account_id integer NOT NULL
);


ALTER TABLE public.account OWNER TO postgres;

--
-- Name: account_account_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.account ALTER COLUMN account_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.account_account_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: account_accountid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.account ALTER COLUMN accountid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.account_accountid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: brand; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.brand (
    brandid integer NOT NULL,
    brand_name character varying(255) NOT NULL,
    description text,
    logo_url character varying(500),
    logourl character varying(500)
);


ALTER TABLE public.brand OWNER TO postgres;

--
-- Name: brand_brandid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.brand ALTER COLUMN brandid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.brand_brandid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: cart; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart (
    cartid integer NOT NULL,
    created_at timestamp(6) without time zone,
    updated_at timestamp(6) without time zone,
    accountid integer NOT NULL,
    createdat timestamp(6) without time zone,
    updatedat timestamp(6) without time zone
);


ALTER TABLE public.cart OWNER TO postgres;

--
-- Name: cart_cartid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.cart ALTER COLUMN cartid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.cart_cartid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: cart_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart_item (
    cart_itemid integer NOT NULL,
    added_at timestamp(6) without time zone,
    quantity integer NOT NULL,
    cartid integer NOT NULL,
    variantid integer NOT NULL
);


ALTER TABLE public.cart_item OWNER TO postgres;

--
-- Name: cart_item_cart_itemid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.cart_item ALTER COLUMN cart_itemid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.cart_item_cart_itemid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: cartitem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cartitem (
    cartitemid integer NOT NULL,
    added_at timestamp(6) without time zone,
    quantity integer NOT NULL,
    cartid integer NOT NULL,
    variantid integer NOT NULL,
    addedat timestamp(6) without time zone
);


ALTER TABLE public.cartitem OWNER TO postgres;

--
-- Name: cartitem_cartitemid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.cartitem ALTER COLUMN cartitemid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.cartitem_cartitemid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: category; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.category (
    categoryid integer NOT NULL,
    category_name character varying(255) NOT NULL,
    description text
);


ALTER TABLE public.category OWNER TO postgres;

--
-- Name: category_categoryid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.category ALTER COLUMN categoryid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.category_categoryid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: inventory; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventory (
    inventoryid integer NOT NULL,
    last_updated timestamp(6) without time zone,
    quantity integer NOT NULL,
    variantid integer NOT NULL,
    lastupdated timestamp(6) without time zone
);


ALTER TABLE public.inventory OWNER TO postgres;

--
-- Name: inventory_inventoryid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.inventory ALTER COLUMN inventoryid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.inventory_inventoryid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification (
    notificationid integer NOT NULL,
    created_at timestamp(6) without time zone,
    is_read smallint,
    message text,
    title character varying(255),
    type character varying(50),
    accountid integer NOT NULL,
    createdat timestamp(6) without time zone,
    isread smallint
);


ALTER TABLE public.notification OWNER TO postgres;

--
-- Name: notification_notificationid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.notification ALTER COLUMN notificationid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.notification_notificationid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: order; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."order" (
    orderid integer NOT NULL,
    created_at timestamp(6) without time zone,
    order_code character varying(100) NOT NULL,
    order_status character varying(50),
    shipping_fee numeric(15,2),
    accountid integer NOT NULL,
    voucherid integer
);


ALTER TABLE public."order" OWNER TO postgres;

--
-- Name: order_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_item (
    order_itemid integer NOT NULL,
    added_at timestamp(6) without time zone,
    quantity integer NOT NULL,
    orderid integer NOT NULL,
    variantid integer NOT NULL
);


ALTER TABLE public.order_item OWNER TO postgres;

--
-- Name: order_item_order_itemid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.order_item ALTER COLUMN order_itemid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.order_item_order_itemid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: order_orderid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public."order" ALTER COLUMN orderid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.order_orderid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: orderitem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orderitem (
    orderitemid integer NOT NULL,
    added_at timestamp(6) without time zone,
    quantity integer NOT NULL,
    orderid integer NOT NULL,
    variantid integer NOT NULL,
    addedat timestamp(6) without time zone
);


ALTER TABLE public.orderitem OWNER TO postgres;

--
-- Name: orderitem_orderitemid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.orderitem ALTER COLUMN orderitemid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.orderitem_orderitemid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    orderid integer NOT NULL,
    created_at timestamp(6) without time zone,
    order_code character varying(100) NOT NULL,
    order_status character varying(50),
    shipping_fee numeric(15,2),
    accountid integer NOT NULL,
    voucherid integer
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_orderid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.orders ALTER COLUMN orderid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.orders_orderid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment (
    paymentid integer NOT NULL,
    amount numeric(15,2) NOT NULL,
    paid_at timestamp(6) without time zone,
    payment_status character varying(50),
    transaction_code character varying(200),
    orderid integer NOT NULL,
    payment_methodid integer NOT NULL,
    paymentmethodid integer NOT NULL,
    paidat timestamp(6) without time zone,
    paymentstatus character varying(50),
    transactioncode character varying(200)
);


ALTER TABLE public.payment OWNER TO postgres;

--
-- Name: payment_method; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_method (
    payment_methodid integer NOT NULL,
    description text,
    method_name character varying(100) NOT NULL,
    provider_name character varying(100)
);


ALTER TABLE public.payment_method OWNER TO postgres;

--
-- Name: payment_method_payment_methodid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.payment_method ALTER COLUMN payment_methodid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.payment_method_payment_methodid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payment_paymentid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.payment ALTER COLUMN paymentid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.payment_paymentid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: paymentmethod; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.paymentmethod (
    paymentmethodid integer NOT NULL,
    description text,
    methodname character varying(100) NOT NULL,
    providername character varying(100)
);


ALTER TABLE public.paymentmethod OWNER TO postgres;

--
-- Name: paymentmethod_paymentmethodid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.paymentmethod ALTER COLUMN paymentmethodid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.paymentmethod_paymentmethodid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product (
    productid integer NOT NULL,
    created_at timestamp(6) without time zone,
    description text,
    product_name character varying(255) NOT NULL,
    status character varying(50),
    updated_at timestamp(6) without time zone,
    brandid integer NOT NULL,
    categoryid integer NOT NULL,
    createdat timestamp(6) without time zone,
    updatedat timestamp(6) without time zone
);


ALTER TABLE public.product OWNER TO postgres;

--
-- Name: product_image; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_image (
    imageid integer NOT NULL,
    alt_text character varying(255),
    image_url character varying(500) NOT NULL,
    is_thumbnail smallint,
    productid integer NOT NULL
);


ALTER TABLE public.product_image OWNER TO postgres;

--
-- Name: product_image_imageid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.product_image ALTER COLUMN imageid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.product_image_imageid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: product_productid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.product ALTER COLUMN productid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.product_productid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: product_variant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_variant (
    variantid integer NOT NULL,
    color character varying(50),
    price numeric(15,2) NOT NULL,
    size character varying(50),
    sku character varying(100),
    status character varying(50),
    weight numeric(10,2),
    productid integer NOT NULL
);


ALTER TABLE public.product_variant OWNER TO postgres;

--
-- Name: product_variant_variantid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.product_variant ALTER COLUMN variantid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.product_variant_variantid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: productimage; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.productimage (
    imageid integer NOT NULL,
    alt_text character varying(255),
    image_url character varying(500) NOT NULL,
    is_thumbnail smallint,
    productid integer NOT NULL,
    alttext character varying(255),
    imageurl character varying(500) NOT NULL,
    isthumbnail smallint
);


ALTER TABLE public.productimage OWNER TO postgres;

--
-- Name: productimage_imageid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.productimage ALTER COLUMN imageid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.productimage_imageid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: productvariant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.productvariant (
    variantid integer NOT NULL,
    color character varying(50),
    price numeric(15,2) NOT NULL,
    size character varying(50),
    sku character varying(100),
    status character varying(50),
    weight numeric(10,2),
    productid integer NOT NULL
);


ALTER TABLE public.productvariant OWNER TO postgres;

--
-- Name: productvariant_variantid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.productvariant ALTER COLUMN variantid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.productvariant_variantid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: review; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.review (
    reviewid integer NOT NULL,
    comment text,
    created_at timestamp(6) without time zone,
    rating smallint NOT NULL,
    accountid integer NOT NULL,
    productid integer NOT NULL,
    createdat timestamp(6) without time zone
);


ALTER TABLE public.review OWNER TO postgres;

--
-- Name: review_reviewid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.review ALTER COLUMN reviewid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.review_reviewid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: shipment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shipment (
    shipmentid integer NOT NULL,
    delivered_at timestamp(6) without time zone,
    shipment_status character varying(50),
    shipped_at timestamp(6) without time zone,
    tracking_code character varying(200),
    orderid integer NOT NULL,
    deliveredat timestamp(6) without time zone,
    shipmentstatus character varying(50),
    shippedat timestamp(6) without time zone,
    trackingcode character varying(200)
);


ALTER TABLE public.shipment OWNER TO postgres;

--
-- Name: shipment_shipmentid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.shipment ALTER COLUMN shipmentid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.shipment_shipmentid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: user_voucher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_voucher (
    user_voucherid integer NOT NULL,
    status character varying(50),
    used_at timestamp(6) without time zone,
    accountid integer NOT NULL,
    voucherid integer NOT NULL
);


ALTER TABLE public.user_voucher OWNER TO postgres;

--
-- Name: user_voucher_user_voucherid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.user_voucher ALTER COLUMN user_voucherid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.user_voucher_user_voucherid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: uservoucher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.uservoucher (
    uservoucherid integer NOT NULL,
    status character varying(50),
    used_at timestamp(6) without time zone,
    accountid integer NOT NULL,
    voucherid integer NOT NULL,
    usedat timestamp(6) without time zone
);


ALTER TABLE public.uservoucher OWNER TO postgres;

--
-- Name: uservoucher_uservoucherid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.uservoucher ALTER COLUMN uservoucherid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.uservoucher_uservoucherid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: voucher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.voucher (
    voucherid integer NOT NULL,
    discount_type character varying(50) NOT NULL,
    discount_value numeric(15,2) NOT NULL,
    end_date timestamp(6) without time zone,
    max_discount numeric(15,2),
    min_order_value numeric(15,2),
    start_date timestamp(6) without time zone,
    status character varying(50),
    usage_limit integer,
    used_count integer,
    voucher_code character varying(100) NOT NULL,
    voucher_name character varying(255),
    discounttype character varying(50) NOT NULL,
    discountvalue numeric(15,2) NOT NULL,
    enddate timestamp(6) without time zone,
    maxdiscount numeric(15,2),
    minordervalue numeric(15,2),
    startdate timestamp(6) without time zone,
    usagelimit integer,
    usedcount integer,
    vouchercode character varying(100) NOT NULL,
    vouchername character varying(255)
);


ALTER TABLE public.voucher OWNER TO postgres;

--
-- Name: voucher_voucherid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.voucher ALTER COLUMN voucherid ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.voucher_voucherid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Account accountId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Account" ALTER COLUMN "accountId" SET DEFAULT nextval('public."Account_accountId_seq"'::regclass);


--
-- Name: Brand brandId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brand" ALTER COLUMN "brandId" SET DEFAULT nextval('public."Brand_brandId_seq"'::regclass);


--
-- Name: Cart cartId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Cart" ALTER COLUMN "cartId" SET DEFAULT nextval('public."Cart_cartId_seq"'::regclass);


--
-- Name: CartItem cartItemId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CartItem" ALTER COLUMN "cartItemId" SET DEFAULT nextval('public."CartItem_cartItemId_seq"'::regclass);


--
-- Name: Category categoryId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Category" ALTER COLUMN "categoryId" SET DEFAULT nextval('public."Category_categoryId_seq"'::regclass);


--
-- Name: Inventory inventoryId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inventory" ALTER COLUMN "inventoryId" SET DEFAULT nextval('public."Inventory_inventoryId_seq"'::regclass);


--
-- Name: Notification notificationId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification" ALTER COLUMN "notificationId" SET DEFAULT nextval('public."Notification_notificationId_seq"'::regclass);


--
-- Name: Order orderId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order" ALTER COLUMN "orderId" SET DEFAULT nextval('public."Order_orderId_seq"'::regclass);


--
-- Name: OrderItem orderItemId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem" ALTER COLUMN "orderItemId" SET DEFAULT nextval('public."OrderItem_orderItemId_seq"'::regclass);


--
-- Name: Payment paymentId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Payment" ALTER COLUMN "paymentId" SET DEFAULT nextval('public."Payment_paymentId_seq"'::regclass);


--
-- Name: PaymentMethod paymentMethodId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PaymentMethod" ALTER COLUMN "paymentMethodId" SET DEFAULT nextval('public."PaymentMethod_paymentMethodId_seq"'::regclass);


--
-- Name: Product productId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Product" ALTER COLUMN "productId" SET DEFAULT nextval('public."Product_productId_seq"'::regclass);


--
-- Name: ProductImage imageId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductImage" ALTER COLUMN "imageId" SET DEFAULT nextval('public."ProductImage_imageId_seq"'::regclass);


--
-- Name: ProductVariant variantId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant" ALTER COLUMN "variantId" SET DEFAULT nextval('public."ProductVariant_variantId_seq"'::regclass);


--
-- Name: Review reviewId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review" ALTER COLUMN "reviewId" SET DEFAULT nextval('public."Review_reviewId_seq"'::regclass);


--
-- Name: Shipment shipmentId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shipment" ALTER COLUMN "shipmentId" SET DEFAULT nextval('public."Shipment_shipmentId_seq"'::regclass);


--
-- Name: UserVoucher userVoucherId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserVoucher" ALTER COLUMN "userVoucherId" SET DEFAULT nextval('public."UserVoucher_userVoucherId_seq"'::regclass);


--
-- Name: Voucher voucherId; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Voucher" ALTER COLUMN "voucherId" SET DEFAULT nextval('public."Voucher_voucherId_seq"'::regclass);


--
-- Data for Name: Account; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Account" ("accountId", "fullName", email, "passwordHash", phone, gender, "dateOfBirth", "avatarUrl", status, "createdAt", "updatedAt", address, role) FROM stdin;
2	Trần Lê Phương Uyên	uyen.tlp@gmail.com	$2a$12$R.o/p89S7zO1eK3K.v8yeeYtA/4V0U8K9W.J3qgGj4H9XmKeV/XPy	0987654321	Nữ	2005-06-02	https://api.velaro.com/images/avatars/uyen.png	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	Đường số 10, Thủ Đức, TP. Hồ Chí Minh	customer
3	Lê Hoàng Nam	nam.lh@gmail.com	$2a$12$R.o/p89S7zO1eK3K.v8yeeYtA/4V0U8K9W.J3qgGj4H9XmKeV/XPy	0905111222	Nam	2000-11-12	https://api.velaro.com/images/avatars/nam.png	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	456 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh	customer
4	Bùi Thị Minh	minhbui@gmail.com	$2a$12$R.o/p89S7zO1eK3K.v8yeeYtA/4V0U8K9W.J3qgGj4H9XmKeV/XPy	0935333444	Nữ	1998-02-15	https://api.velaro.com/images/avatars/minh.png	suspended	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	789 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh	customer
8	Trong 	et@gmail.com	$2a$10$yV0cZ7EUJQ2tIzjpMiSi8O041tRO9tktMaFdZ8Cq96OGIzttKBwiG	0393654835	MALE	2005-06-02	https://pub-1ad8a70ee5454323b1c94599a5e2d27b.r2.dev/c92945dc-7073-407e-a41e-18f16cd4202d.png	active	2026-06-12 18:40:59.916869	2026-06-13 11:04:28.661631	153 Đ. Nam Cao	admin
6	Test User	newtest99@example.com	$2a$10$KWiU.wJalavl7wTeXJDqs.Lue5XbpfylQsnqlN5OUeCfw0gOlP7pO	0987654399	MALE	2000-01-01	\N	active	2026-06-12 18:37:47.640764	2026-06-12 18:37:47.640764	123 Test Street	customer
5	uyen	rfd@gmial.com	$2a$10$R7wXuIATvcO8S0knhtwD5e01S87izPmp3EeC95iw5z5iZqZakb/E6	0974132957	Nam	2005-08-09	https://pub-ec319e6995b94c4bb075c25cb20b175d.r2.dev/eded2c73-72cc-402e-a659-7d8f07c128b0.png	active	2026-06-12 00:58:17.09025	2026-06-13 00:16:51.239389	hghed.bcdhgf	customer
9	 Trần	le@gmail.com	$2a$10$YX363XhFqKt.fsGr1IMTcOvXyY396tMSWUdmwpP9VkLu5NbP/TVMe	0987546378	FEMALE	2007-05-31	https://pub-1ad8a70ee5454323b1c94599a5e2d27b.r2.dev/175b3400-c05e-4a06-8585-04071fb462d0.png	active	2026-06-12 23:32:35.508082	2026-06-13 21:56:38.045901	khong co	manager
11	System Admin	admin@velaro.com	$2a$10$ExF2RkInDglPdzcQv2AohONmaMcafBPlpcf9yXxYKOKzbiHgZ9HNO	0123456789	\N	\N	\N	active	2026-06-13 10:44:56.522461	2026-06-13 10:44:56.522461	\N	admin
21	Nguyễn Ánh Hồng 	AnhHong@gmail.com	$2a$10$tCaePDk1byWj4pjhvcf3eeI8XP6by/u.N.3NOElfw1nAOAPaJolUK	\N	\N	\N	\N	active	2026-06-13 21:21:54.509787	2026-06-13 21:21:54.509787	\N	admin
10	Uyên Phương	uyen265@gmail.com	$2a$10$XKgGLYU6NQxK9YCzqYm.g.paSeZAii/zom7u1znxGVWwJ3Z3hsdJy	0393783989	MALE	2005-06-02	https://pub-1ad8a70ee5454323b1c94599a5e2d27b.r2.dev/f360dad1-4c9e-4951-97f6-87c6dc6c99a6.png	active	2026-06-13 10:08:11.871196	2026-06-13 20:53:54.696105	153 Đ. Nam Cao	customer
12	khang	khang@gmail.com	$2a$10$Da3iaCOEfb5XD1O/fBfWYufBeApHF3E/BP5DO6ZCEohUFmoqy3wc.	0939746352	FEMALE	2009-05-02	https://pub-1ad8a70ee5454323b1c94599a5e2d27b.r2.dev/68fa45e0-e713-4224-9d3d-224a83bbc36d.png	active	2026-06-13 10:52:22.955393	2026-06-13 21:56:07.913805	153 Đ. Nam Cao	customer
13	Nhím	nhim@gmail.com	$2a$10$rVd8FHu1Eda1weUOUbEk6edq09kprT5YERnqATsn484KNuSSN678W	0393927364	FEMALE	2009-02-28	\N	active	2026-06-13 17:11:51.324	2026-06-13 21:23:30.881522	153 Đ. Nam Cao	manager
24	Khang	Khangle@gmail.com	$2a$10$2xyI852Njo2ig8LiE9e6FeWNc/UdgxLeKOSUQejIrTYNYF5b1yzAq	\N	\N	\N	\N	active	2026-06-14 21:46:39.352955	2026-06-14 21:46:39.352955	\N	staff
\.


--
-- Data for Name: Brand; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Brand" ("brandId", "brandName", description, "logoUrl", logo_url) FROM stdin;
1	Velaro Premium	Thương hiệu phụ kiện nam cao cấp, phong cách lịch lãm.	https://api.velaro.com/images/brands/velaro.png	\N
2	Monolith	Thiết kế tối giản, hiện đại và thực dụng cho quý ông đô thị.	https://api.velaro.com/images/brands/monolith.png	\N
3	Aegis Leather	Chuyên các sản phẩm từ da thật nguyên tấm, chế tác thủ công.	https://api.velaro.com/images/brands/aegis.png	\N
\.


--
-- Data for Name: Cart; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Cart" ("cartId", "accountId", "createdAt", "updatedAt", created_at, updated_at) FROM stdin;
1	2	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
2	3	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
3	13	2026-06-14 23:32:40.568011	2026-06-14 23:32:40.568011	\N	\N
\.


--
-- Data for Name: CartItem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CartItem" ("cartItemId", "cartId", "variantId", quantity, "addedAt", added_at) FROM stdin;
1	1	1	1	2026-06-11 20:43:28.799571	\N
2	1	3	2	2026-06-11 20:43:28.799571	\N
3	2	4	1	2026-06-11 20:43:28.799571	\N
4	3	1	1	2026-06-14 23:32:40.587346	\N
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Category" ("categoryId", "categoryName", description) FROM stdin;
1	Ví Da	Các loại ví đứng, ví ngang, ví mini card holder làm từ da thật.
2	Thắt Lưng	Thắt lưng da bò, da cá sấu với mặt khóa hợp kim không gỉ.
3	Cà Vạt & Ghim	Cà vạt lụa, ghim cài áo và măng sét sang trọng cho quý ông.
\.


--
-- Data for Name: Inventory; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Inventory" ("inventoryId", "variantId", quantity, "lastUpdated", last_updated) FROM stdin;
1	1	50	2026-06-11 20:43:28.799571	\N
2	2	35	2026-06-11 20:43:28.799571	\N
3	3	100	2026-06-11 20:43:28.799571	\N
4	4	20	2026-06-11 20:43:28.799571	\N
5	5	0	2026-06-11 20:43:28.799571	\N
6	6	15	2026-06-11 20:43:28.799571	\N
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Notification" ("notificationId", "accountId", title, message, type, "isRead", "createdAt", created_at, is_read) FROM stdin;
1	2	Đơn hàng hoàn thành	Đơn hàng ORD-20260611-001 của bạn đã được giao thành công.	order_update	t	2026-06-11 20:43:28.799571	\N	\N
2	3	Đặt hàng thành công	Đơn hàng ORD-20260611-002 đang chờ hệ thống xác nhận.	order_update	f	2026-06-11 20:43:28.799571	\N	\N
3	2	Voucher mới cho bạn	Bạn vừa nhận được mã giảm giá VELARONEW giảm ngay 10%.	promotion	f	2026-06-11 20:43:28.799571	\N	\N
\.


--
-- Data for Name: OTPToken; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."OTPToken" (id, email, expirationtime, otpcode, type) FROM stdin;
3	tranlephuonguyen265@gmail.com	2026-06-13 17:42:59.281887	362316	REGISTER
\.


--
-- Data for Name: Order; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Order" ("orderId", "accountId", "voucherId", "orderCode", "shippingFee", "orderStatus", "createdAt", created_at, order_status, shipping_fee) FROM stdin;
1	2	2	ORD-20260611-001	30000.00	completed	2026-06-11 20:43:28.799571	\N	\N	\N
2	3	\N	ORD-20260611-002	0.00	pending	2026-06-11 20:43:28.799571	\N	\N	\N
\.


--
-- Data for Name: OrderItem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."OrderItem" ("orderItemId", "orderId", "variantId", quantity, "addedAt", added_at) FROM stdin;
1	1	1	1	2026-06-11 20:43:28.799571	\N
2	2	4	1	2026-06-11 20:43:28.799571	\N
\.


--
-- Data for Name: Payment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Payment" ("paymentId", "orderId", "paymentMethodId", "transactionCode", amount, "paymentStatus", "paidAt", paid_at, payment_status, transaction_code) FROM stdin;
1	1	2	MOMO_TXN_99887711	430000.00	completed	2026-06-11 18:43:28.799571	\N	\N	\N
2	2	1	\N	650000.00	pending	\N	\N	\N	\N
\.


--
-- Data for Name: PaymentMethod; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PaymentMethod" ("paymentMethodId", "methodName", "providerName", description, provider_name) FROM stdin;
1	COD	Velaro Express	Thanh toán tiền mặt trực tiếp khi nhận hàng.	\N
2	Ví Điện Tử MoMo	MoMo Wallet	Chuyển toán qua cổng ứng dụng MoMo.	\N
3	Thẻ Quốc Tế	VNPAY	Hỗ trợ thẻ Visa, Mastercard, JCB qua cổng VNPAY.	\N
\.


--
-- Data for Name: Product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Product" ("productId", "categoryId", "brandId", "productName", description, status, "createdAt", "updatedAt", created_at, updated_at) FROM stdin;
1	1	1	Ví Da Classic Velaro	Ví da bò dập vân Saffiano cao cấp, kiểu dáng ngang truyền thống.	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
2	1	2	Ví Card Minimalist Monolith	Thiết kế siêu mỏng nhẹ, đựng vừa 6 thẻ và tiền mặt gấp gọn.	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
3	2	3	Thắt Lưng Da Nguyên Tấm Aegis	Dây da bò nguyên tấm kết hợp khóa tự động thông minh bằng hợp kim.	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
4	3	1	Bộ Cà Vạt Lụa Velaro Luxury	Set gồm cà vạt lụa 100%, khăn cài túi áo và thanh kẹp cà vạt.	active	2026-06-11 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N
\.


--
-- Data for Name: ProductImage; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProductImage" ("imageId", "productId", "imageUrl", "altText", "isThumbnail", alt_text, is_thumbnail) FROM stdin;
1	1	https://api.velaro.com/images/products/wallet-classic-black-1.png	Mặt trước ví classic đen	t	\N	\N
2	1	https://api.velaro.com/images/products/wallet-classic-black-2.png	Mặt trong ví classic đen	f	\N	\N
3	2	https://api.velaro.com/images/products/wallet-mini-grey.png	Ví card tối giản xám	t	\N	\N
4	3	https://api.velaro.com/images/products/belt-aegis-black.png	Thắt lưng da đen nguyên tấm	t	\N	\N
5	4	https://api.velaro.com/images/products/tie-luxury-blue.png	Set cà vạt xanh navy	t	\N	\N
\.


--
-- Data for Name: ProductVariant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProductVariant" ("variantId", "productId", sku, size, color, price, weight, status) FROM stdin;
1	1	VL-W-CLA-BLK	Standard	Đen Lịch Lãm	450000.00	150.00	active
2	1	VL-W-CLA-BRW	Standard	Nâu Cổ Điển	450000.00	150.00	active
3	2	MN-W-MIN-GRY	Mini	Xám Không Gian	290000.00	80.00	active
4	3	AG-B-ORI-BLK	120cm	Đen Bóng	650000.00	250.00	active
5	3	AG-B-ORI-BRW	125cm	Nâu Cà Phê	670000.00	260.00	active
6	4	VL-T-LUX-BLU	8cm	Xanh Navy Vân Sọc	350000.00	120.00	active
\.


--
-- Data for Name: Review; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Review" ("reviewId", "accountId", "productId", rating, comment, "createdAt", created_at) FROM stdin;
1	2	1	5	Ví rất đẹp, da sờ mịn và form cứng cáp. Giao hàng cực nhanh luôn ạ!	2026-06-11 20:43:28.799571	\N
2	3	3	4	Thắt lưng ổn, mặt khóa sáng bóng, tuy nhiên dây hơi dài so với mình.	2026-06-11 20:43:28.799571	\N
\.


--
-- Data for Name: SecurityLog; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SecurityLog" ("logId", action, details, email, "ipAddress", "timestamp") FROM stdin;
1	LOGIN_SUCCESS	Đăng nhập thành công	uyen265@gmail.com	N/A	2026-06-13 21:41:36.523385
2	LOGIN_SUCCESS	Đăng nhập thành công	AnhHong@gmail.com	N/A	2026-06-13 21:41:46.644187
3	LOGIN_SUCCESS	Đăng nhập thành công	HoangKhang@gmail.com	N/A	2026-06-13 21:41:56.731555
4	LOGIN_SUCCESS	Đăng nhập thành công	uyen265@gmail.com	N/A	2026-06-13 21:42:04.227892
5	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 21:42:24.689836
6	LOGIN_SUCCESS	Đăng nhập thành công	uyen265@gmail.com	N/A	2026-06-13 21:44:13.289448
7	LOGIN_SUCCESS	Đăng nhập thành công	HoangKhang@gmail.com	N/A	2026-06-13 21:45:41.68188
8	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 21:45:47.684834
9	CREATE_ACCOUNT	Đã tạo tài khoản nội bộ: thang@gmail.com	SYSTEM	N/A	2026-06-13 21:46:16.907987
10	TOGGLE_STATUS	Thay đổi trạng thái tài khoản le@gmail.com thành inactive	SYSTEM	N/A	2026-06-13 21:47:22.923565
11	TOGGLE_STATUS	Thay đổi trạng thái tài khoản le@gmail.com thành active	SYSTEM	N/A	2026-06-13 21:47:35.565146
12	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 21:50:27.559959
13	LOGIN_SUCCESS	Đăng nhập thành công	le@gmail.com	N/A	2026-06-13 21:55:24.332763
14	LOGIN_SUCCESS	Đăng nhập thành công	khang@gmail.com	N/A	2026-06-13 21:55:56.016197
15	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 21:56:20.327751
16	TOGGLE_STATUS	Thay đổi trạng thái tài khoản le@gmail.com thành inactive	SYSTEM	N/A	2026-06-13 21:56:37.515828
17	TOGGLE_STATUS	Thay đổi trạng thái tài khoản le@gmail.com thành active	SYSTEM	N/A	2026-06-13 21:56:38.051209
18	BACKUP_CREATE	Tạo bản sao lưu: backup_20260613_221601.sql	et@gmail.com	N/A	2026-06-13 22:16:01.653991
19	BACKUP_CREATE	Tạo bản sao lưu: backup_20260613_222422.sql	et@gmail.com	N/A	2026-06-13 22:24:22.397437
20	BACKUP_DELETE	Xóa bản sao lưu: backup_20260613_222422.sql	et@gmail.com	N/A	2026-06-13 22:29:04.01759
21	BACKUP_DELETE	Xóa bản sao lưu: backup_20260613_221601.sql	et@gmail.com	N/A	2026-06-13 22:29:07.5343
22	LOGIN_SUCCESS	Đăng nhập thành công	le@gmail.com	N/A	2026-06-13 22:38:56.085096
23	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 22:49:05.486766
24	BACKUP_CREATE	Tạo bản sao lưu: backup_20260613_232148.sql	et@gmail.com	N/A	2026-06-13 23:21:48.82684
25	BACKUP_DELETE	Xóa bản sao lưu: backup_20260613_232148.sql	et@gmail.com	N/A	2026-06-13 23:22:39.399412
26	BACKUP_CREATE	Tạo bản sao lưu: backup_20260613_235134.sql	et@gmail.com	N/A	2026-06-13 23:51:34.457556
27	BACKUP_DELETE	Xóa bản sao lưu: backup_20260613_235134.sql	et@gmail.com	N/A	2026-06-13 23:52:29.572589
28	LOGIN_SUCCESS	Đăng nhập thành công	le@gmail.com	N/A	2026-06-13 23:54:20.457894
29	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-13 23:57:51.669657
30	BACKUP_CREATE	Tạo bản sao lưu: backup_20260613_235801.sql	et@gmail.com	N/A	2026-06-13 23:58:01.17339
31	BACKUP_DELETE	Xóa bản sao lưu: backup_20260613_235801.sql	et@gmail.com	N/A	2026-06-13 23:59:53.36592
32	LOGIN_SUCCESS	Đăng nhập thành công	AnhHong@gmail.com	N/A	2026-06-14 21:46:17.147377
33	CREATE_ACCOUNT	Đã tạo tài khoản nội bộ: Khangle@gmail.com	SYSTEM	N/A	2026-06-14 21:46:39.358575
34	BACKUP_CREATE	Tạo bản sao lưu: backup_20260614_215626.sql	AnhHong@gmail.com	N/A	2026-06-14 21:56:27.49929
35	BACKUP_CREATE	Tạo bản sao lưu: backup_20260614_224516.sql	AnhHong@gmail.com	N/A	2026-06-14 22:45:17.67902
36	BACKUP_DELETE	Xóa bản sao lưu: backup_20260614_224516.sql	AnhHong@gmail.com	N/A	2026-06-14 22:46:04.526388
37	LOGIN_SUCCESS	Đăng nhập thành công	nhim@gmail.com	N/A	2026-06-14 23:32:18.076907
38	LOGIN_SUCCESS	Đăng nhập thành công	khang@gmail.com	N/A	2026-06-14 23:34:20.579549
39	LOGIN_SUCCESS	Đăng nhập thành công	et@gmail.com	N/A	2026-06-15 01:35:25.476746
\.


--
-- Data for Name: Shipment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Shipment" ("shipmentId", "orderId", "trackingCode", "shipmentStatus", "shippedAt", "deliveredAt", delivered_at, shipment_status, shipped_at, tracking_code) FROM stdin;
1	1	SPX-VN-99221100	delivered	2026-06-10 20:43:28.799571	2026-06-11 20:43:28.799571	\N	\N	\N	\N
2	2	\N	pending	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: UserVoucher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."UserVoucher" ("userVoucherId", "accountId", "voucherId", "usedAt", status, used_at) FROM stdin;
1	2	1	\N	available	\N
2	2	2	2026-06-11 15:43:28.799571	used	\N
3	3	1	\N	available	\N
\.


--
-- Data for Name: Voucher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Voucher" ("voucherId", "voucherCode", "voucherName", "discountType", "discountValue", "minOrderValue", "maxDiscount", "startDate", "endDate", "usageLimit", "usedCount", status, end_date, max_discount, min_order_value, start_date, usage_limit, used_count, voucher_name) FROM stdin;
1	VELARONEW	Ưu đãi thành viên mới	percentage	10.00	0.00	50000.00	2026-06-10 20:43:28.799571	2026-07-11 20:43:28.799571	500	12	active	\N	\N	\N	\N	\N	\N	\N
2	VIPGIAM50K	Giảm trực tiếp 50k cho đơn hàng	fixed_amount	50000.00	400000.00	50000.00	2026-06-09 20:43:28.799571	2026-06-18 20:43:28.799571	100	5	active	\N	\N	\N	\N	\N	\N	\N
3	SUMMERVIBE	Mã giảm giá mùa hè hết hạn	percentage	15.00	200000.00	100000.00	2026-04-12 20:43:28.799571	2026-05-12 20:43:28.799571	200	200	expired	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: account; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.account (accountid, address, avatar_url, created_at, date_of_birth, email, full_name, gender, password_hash, phone, role, status, updated_at, account_id) FROM stdin;
1	\N	\N	2026-06-11 20:38:58.473785	\N	admin@velaro.com	System Admin	\N	$2a$10$8hf2io7WZ9pD4mhJgKlTdOtEcEimrCGlQC8g2Vzi..cvCq86mLnMK	0123456789	admin	active	2026-06-11 20:38:58.473785	1
2	\N	\N	2026-06-12 00:38:29.409133	\N	tranlephuonguyen265@gmail.com	quách trọng	\N	$2a$10$m4ZQWcbKpZMoXxyr4B3TnuDqfTNK70SkkE4UOB2PPnu7zfhfEfcDy	09742345678	customer	active	2026-06-12 00:38:29.409133	2
3	cbdjfg, dyegfy	\N	2026-06-12 00:46:16.536337	2005-06-02	rfd@gmial.com	uyen	Nữ	$2a$10$sQlqY2z5VrIU4uPQ6a8z6ODAukd/6WoXTNnK9nfNUXtNgnau90psu	0974132957	customer	active	2026-06-12 00:46:16.536337	3
4	\N	\N	2026-06-12 18:11:17.810273	2005-06-02	uyen265@gmail.com	Uyên Phương	FEMALE	$2a$10$Bg4tHV0kq7YjKOkcDhAMzuX3PUTmnXyOmRpsfYpFo3qEueIkHxpGm	0393783957	customer	active	2026-06-12 18:11:17.810273	4
5	153 Đ. Nam Cao	\N	2026-06-12 18:18:35.559648	2005-06-02	trong@gmail.com	 Phương	FEMALE	$2a$10$l3CWeAc5sMTTWzJ7ynrSCe9gudVGx8N8f/U82sKtZevECrP98b0vu	0393785679	customer	active	2026-06-12 18:18:35.559648	5
6	153 Đ. Nam Cao	\N	2026-06-12 18:25:18.331615	2005-06-02	quach@gmail.com	Trong 	MALE	$2a$10$INFRxQ/ohQXW6Stl8Jns0uflwL.7dQe6ueQuRVg2.z4/Fkih91gmi	0974132965	customer	active	2026-06-12 18:25:18.331615	6
7	khong co	\N	2026-06-12 18:31:15.045991	2005-06-01	erg@gmail.com	Uyên Trần	FEMALE	$2a$10$/DBYll2W4oIJyxeU52bNteR/9aY.dcw/cTN4XfU19B4hBYX6Zy3Fy	0908132957	customer	active	2026-06-12 18:31:15.045991	7
\.


--
-- Data for Name: brand; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.brand (brandid, brand_name, description, logo_url, logourl) FROM stdin;
1	Rolex	Luxury Watches	\N	\N
2	Gucci	High-end Fashion	\N	\N
\.


--
-- Data for Name: cart; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart (cartid, created_at, updated_at, accountid, createdat, updatedat) FROM stdin;
\.


--
-- Data for Name: cart_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart_item (cart_itemid, added_at, quantity, cartid, variantid) FROM stdin;
\.


--
-- Data for Name: cartitem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cartitem (cartitemid, added_at, quantity, cartid, variantid, addedat) FROM stdin;
\.


--
-- Data for Name: category; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.category (categoryid, category_name, description) FROM stdin;
1	Watches	Premium Men's Watches
2	Wallets	Leather Wallets
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventory (inventoryid, last_updated, quantity, variantid, lastupdated) FROM stdin;
\.


--
-- Data for Name: notification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification (notificationid, created_at, is_read, message, title, type, accountid, createdat, isread) FROM stdin;
\.


--
-- Data for Name: order; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."order" (orderid, created_at, order_code, order_status, shipping_fee, accountid, voucherid) FROM stdin;
\.


--
-- Data for Name: order_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_item (order_itemid, added_at, quantity, orderid, variantid) FROM stdin;
\.


--
-- Data for Name: orderitem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orderitem (orderitemid, added_at, quantity, orderid, variantid, addedat) FROM stdin;
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (orderid, created_at, order_code, order_status, shipping_fee, accountid, voucherid) FROM stdin;
\.


--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment (paymentid, amount, paid_at, payment_status, transaction_code, orderid, payment_methodid, paymentmethodid, paidat, paymentstatus, transactioncode) FROM stdin;
\.


--
-- Data for Name: payment_method; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_method (payment_methodid, description, method_name, provider_name) FROM stdin;
\.


--
-- Data for Name: paymentmethod; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.paymentmethod (paymentmethodid, description, methodname, providername) FROM stdin;
\.


--
-- Data for Name: product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product (productid, created_at, description, product_name, status, updated_at, brandid, categoryid, createdat, updatedat) FROM stdin;
1	2026-06-11 20:53:25.332528	Classic diving watch	Rolex Submariner	active	\N	1	1	\N	\N
2	2026-06-11 20:53:25.332528	Genuine leather wallet with GG logo	Gucci Leather Wallet	active	\N	2	2	\N	\N
\.


--
-- Data for Name: product_image; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_image (imageid, alt_text, image_url, is_thumbnail, productid) FROM stdin;
\.


--
-- Data for Name: product_variant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_variant (variantid, color, price, size, sku, status, weight, productid) FROM stdin;
1	Silver/Black	9500.00	One Size	ROL-SUB-001	active	\N	1
2	Black	450.00	Standard	GUC-WAL-001	active	\N	2
\.


--
-- Data for Name: productimage; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.productimage (imageid, alt_text, image_url, is_thumbnail, productid, alttext, imageurl, isthumbnail) FROM stdin;
\.


--
-- Data for Name: productvariant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.productvariant (variantid, color, price, size, sku, status, weight, productid) FROM stdin;
\.


--
-- Data for Name: review; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.review (reviewid, comment, created_at, rating, accountid, productid, createdat) FROM stdin;
\.


--
-- Data for Name: shipment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shipment (shipmentid, delivered_at, shipment_status, shipped_at, tracking_code, orderid, deliveredat, shipmentstatus, shippedat, trackingcode) FROM stdin;
\.


--
-- Data for Name: user_voucher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_voucher (user_voucherid, status, used_at, accountid, voucherid) FROM stdin;
\.


--
-- Data for Name: uservoucher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.uservoucher (uservoucherid, status, used_at, accountid, voucherid, usedat) FROM stdin;
\.


--
-- Data for Name: voucher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.voucher (voucherid, discount_type, discount_value, end_date, max_discount, min_order_value, start_date, status, usage_limit, used_count, voucher_code, voucher_name, discounttype, discountvalue, enddate, maxdiscount, minordervalue, startdate, usagelimit, usedcount, vouchercode, vouchername) FROM stdin;
\.


--
-- Name: Account_accountId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Account_accountId_seq"', 24, true);


--
-- Name: Brand_brandId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Brand_brandId_seq"', 3, true);


--
-- Name: CartItem_cartItemId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."CartItem_cartItemId_seq"', 4, true);


--
-- Name: Cart_cartId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Cart_cartId_seq"', 3, true);


--
-- Name: Category_categoryId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Category_categoryId_seq"', 3, true);


--
-- Name: Inventory_inventoryId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Inventory_inventoryId_seq"', 6, true);


--
-- Name: Notification_notificationId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Notification_notificationId_seq"', 3, true);


--
-- Name: OTPToken_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."OTPToken_id_seq"', 5, true);


--
-- Name: OrderItem_orderItemId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."OrderItem_orderItemId_seq"', 2, true);


--
-- Name: Order_orderId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Order_orderId_seq"', 2, true);


--
-- Name: PaymentMethod_paymentMethodId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."PaymentMethod_paymentMethodId_seq"', 3, true);


--
-- Name: Payment_paymentId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Payment_paymentId_seq"', 2, true);


--
-- Name: ProductImage_imageId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."ProductImage_imageId_seq"', 5, true);


--
-- Name: ProductVariant_variantId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."ProductVariant_variantId_seq"', 6, true);


--
-- Name: Product_productId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Product_productId_seq"', 4, true);


--
-- Name: Review_reviewId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Review_reviewId_seq"', 2, true);


--
-- Name: SecurityLog_logId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."SecurityLog_logId_seq"', 39, true);


--
-- Name: Shipment_shipmentId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Shipment_shipmentId_seq"', 2, true);


--
-- Name: UserVoucher_userVoucherId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."UserVoucher_userVoucherId_seq"', 3, true);


--
-- Name: Voucher_voucherId_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Voucher_voucherId_seq"', 3, true);


--
-- Name: account_account_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.account_account_id_seq', 7, true);


--
-- Name: account_accountid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.account_accountid_seq', 7, true);


--
-- Name: brand_brandid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.brand_brandid_seq', 2, true);


--
-- Name: cart_cartid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cart_cartid_seq', 1, false);


--
-- Name: cart_item_cart_itemid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cart_item_cart_itemid_seq', 1, false);


--
-- Name: cartitem_cartitemid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cartitem_cartitemid_seq', 1, false);


--
-- Name: category_categoryid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.category_categoryid_seq', 2, true);


--
-- Name: inventory_inventoryid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.inventory_inventoryid_seq', 1, false);


--
-- Name: notification_notificationid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notification_notificationid_seq', 1, false);


--
-- Name: order_item_order_itemid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_item_order_itemid_seq', 1, false);


--
-- Name: order_orderid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_orderid_seq', 1, false);


--
-- Name: orderitem_orderitemid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orderitem_orderitemid_seq', 1, false);


--
-- Name: orders_orderid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_orderid_seq', 1, false);


--
-- Name: payment_method_payment_methodid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payment_method_payment_methodid_seq', 1, false);


--
-- Name: payment_paymentid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payment_paymentid_seq', 1, false);


--
-- Name: paymentmethod_paymentmethodid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.paymentmethod_paymentmethodid_seq', 1, false);


--
-- Name: product_image_imageid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_image_imageid_seq', 1, false);


--
-- Name: product_productid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_productid_seq', 2, true);


--
-- Name: product_variant_variantid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_variant_variantid_seq', 2, true);


--
-- Name: productimage_imageid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.productimage_imageid_seq', 1, false);


--
-- Name: productvariant_variantid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.productvariant_variantid_seq', 1, false);


--
-- Name: review_reviewid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.review_reviewid_seq', 1, false);


--
-- Name: shipment_shipmentid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.shipment_shipmentid_seq', 1, false);


--
-- Name: user_voucher_user_voucherid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_voucher_user_voucherid_seq', 1, false);


--
-- Name: uservoucher_uservoucherid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.uservoucher_uservoucherid_seq', 1, false);


--
-- Name: voucher_voucherid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.voucher_voucherid_seq', 1, false);


--
-- Name: Account Account_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_email_key" UNIQUE (email);


--
-- Name: Account Account_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_pkey" PRIMARY KEY ("accountId");


--
-- Name: Brand Brand_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brand"
    ADD CONSTRAINT "Brand_pkey" PRIMARY KEY ("brandId");


--
-- Name: CartItem CartItem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CartItem"
    ADD CONSTRAINT "CartItem_pkey" PRIMARY KEY ("cartItemId");


--
-- Name: Cart Cart_accountId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Cart"
    ADD CONSTRAINT "Cart_accountId_key" UNIQUE ("accountId");


--
-- Name: Cart Cart_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Cart"
    ADD CONSTRAINT "Cart_pkey" PRIMARY KEY ("cartId");


--
-- Name: Category Category_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY ("categoryId");


--
-- Name: Inventory Inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT "Inventory_pkey" PRIMARY KEY ("inventoryId");


--
-- Name: Inventory Inventory_variantId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT "Inventory_variantId_key" UNIQUE ("variantId");


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY ("notificationId");


--
-- Name: OTPToken OTPToken_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OTPToken"
    ADD CONSTRAINT "OTPToken_pkey" PRIMARY KEY (id);


--
-- Name: OrderItem OrderItem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("orderItemId");


--
-- Name: Order Order_orderCode_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT "Order_orderCode_key" UNIQUE ("orderCode");


--
-- Name: Order Order_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT "Order_pkey" PRIMARY KEY ("orderId");


--
-- Name: PaymentMethod PaymentMethod_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PaymentMethod"
    ADD CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("paymentMethodId");


--
-- Name: Payment Payment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_pkey" PRIMARY KEY ("paymentId");


--
-- Name: ProductImage ProductImage_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductImage"
    ADD CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("imageId");


--
-- Name: ProductVariant ProductVariant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant"
    ADD CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("variantId");


--
-- Name: ProductVariant ProductVariant_sku_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant"
    ADD CONSTRAINT "ProductVariant_sku_key" UNIQUE (sku);


--
-- Name: Product Product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Product"
    ADD CONSTRAINT "Product_pkey" PRIMARY KEY ("productId");


--
-- Name: Review Review_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_pkey" PRIMARY KEY ("reviewId");


--
-- Name: SecurityLog SecurityLog_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SecurityLog"
    ADD CONSTRAINT "SecurityLog_pkey" PRIMARY KEY ("logId");


--
-- Name: Shipment Shipment_orderId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shipment"
    ADD CONSTRAINT "Shipment_orderId_key" UNIQUE ("orderId");


--
-- Name: Shipment Shipment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shipment"
    ADD CONSTRAINT "Shipment_pkey" PRIMARY KEY ("shipmentId");


--
-- Name: UserVoucher UserVoucher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserVoucher"
    ADD CONSTRAINT "UserVoucher_pkey" PRIMARY KEY ("userVoucherId");


--
-- Name: Voucher Voucher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Voucher"
    ADD CONSTRAINT "Voucher_pkey" PRIMARY KEY ("voucherId");


--
-- Name: Voucher Voucher_voucherCode_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Voucher"
    ADD CONSTRAINT "Voucher_voucherCode_key" UNIQUE ("voucherCode");


--
-- Name: account account_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT account_pkey PRIMARY KEY (accountid);


--
-- Name: brand brand_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand
    ADD CONSTRAINT brand_pkey PRIMARY KEY (brandid);


--
-- Name: cart_item cart_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_item
    ADD CONSTRAINT cart_item_pkey PRIMARY KEY (cart_itemid);


--
-- Name: cart cart_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_pkey PRIMARY KEY (cartid);


--
-- Name: cartitem cartitem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cartitem
    ADD CONSTRAINT cartitem_pkey PRIMARY KEY (cartitemid);


--
-- Name: category category_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.category
    ADD CONSTRAINT category_pkey PRIMARY KEY (categoryid);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (inventoryid);


--
-- Name: notification notification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification
    ADD CONSTRAINT notification_pkey PRIMARY KEY (notificationid);


--
-- Name: order_item order_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_item
    ADD CONSTRAINT order_item_pkey PRIMARY KEY (order_itemid);


--
-- Name: order order_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT order_pkey PRIMARY KEY (orderid);


--
-- Name: orderitem orderitem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_pkey PRIMARY KEY (orderitemid);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (orderid);


--
-- Name: payment_method payment_method_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_method
    ADD CONSTRAINT payment_method_pkey PRIMARY KEY (payment_methodid);


--
-- Name: payment payment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_pkey PRIMARY KEY (paymentid);


--
-- Name: paymentmethod paymentmethod_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.paymentmethod
    ADD CONSTRAINT paymentmethod_pkey PRIMARY KEY (paymentmethodid);


--
-- Name: product_image product_image_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_image
    ADD CONSTRAINT product_image_pkey PRIMARY KEY (imageid);


--
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (productid);


--
-- Name: product_variant product_variant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variant
    ADD CONSTRAINT product_variant_pkey PRIMARY KEY (variantid);


--
-- Name: productimage productimage_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productimage
    ADD CONSTRAINT productimage_pkey PRIMARY KEY (imageid);


--
-- Name: productvariant productvariant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productvariant
    ADD CONSTRAINT productvariant_pkey PRIMARY KEY (variantid);


--
-- Name: review review_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_pkey PRIMARY KEY (reviewid);


--
-- Name: shipment shipment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipment
    ADD CONSTRAINT shipment_pkey PRIMARY KEY (shipmentid);


--
-- Name: cart uk6jrtg4mb0uhw94gjwpmlxtbu9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT uk6jrtg4mb0uhw94gjwpmlxtbu9 UNIQUE (accountid);


--
-- Name: inventory ukc6sq2egej5iguiyn97embgouw; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT ukc6sq2egej5iguiyn97embgouw UNIQUE (variantid);


--
-- Name: orders ukdhk2umg8ijjkg4njg6891trit; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT ukdhk2umg8ijjkg4njg6891trit UNIQUE (order_code);


--
-- Name: shipment uke153u0x1evwfhadi3p0j1mnp5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipment
    ADD CONSTRAINT uke153u0x1evwfhadi3p0j1mnp5 UNIQUE (orderid);


--
-- Name: order ukens64i8ly32olsxi896h4ytk8; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT ukens64i8ly32olsxi896h4ytk8 UNIQUE (order_code);


--
-- Name: voucher ukgmprn3p2d9uvxl7iddotrr6px; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher
    ADD CONSTRAINT ukgmprn3p2d9uvxl7iddotrr6px UNIQUE (vouchercode);


--
-- Name: product_variant ukivtjmjnhkb977nvkx92oyujw8; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variant
    ADD CONSTRAINT ukivtjmjnhkb977nvkx92oyujw8 UNIQUE (sku);


--
-- Name: voucher ukpt2fcgppqfc1tbcvqctm7nuet; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher
    ADD CONSTRAINT ukpt2fcgppqfc1tbcvqctm7nuet UNIQUE (voucher_code);


--
-- Name: productvariant ukpwk1i8ca0sgw1tepvo64l5mh3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productvariant
    ADD CONSTRAINT ukpwk1i8ca0sgw1tepvo64l5mh3 UNIQUE (sku);


--
-- Name: account ukq0uja26qgu1atulenwup9rxyr; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT ukq0uja26qgu1atulenwup9rxyr UNIQUE (email);


--
-- Name: CartItem uqcartvariant; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CartItem"
    ADD CONSTRAINT uqcartvariant UNIQUE ("cartId", "variantId");


--
-- Name: user_voucher user_voucher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_voucher
    ADD CONSTRAINT user_voucher_pkey PRIMARY KEY (user_voucherid);


--
-- Name: uservoucher uservoucher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.uservoucher
    ADD CONSTRAINT uservoucher_pkey PRIMARY KEY (uservoucherid);


--
-- Name: voucher voucher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher
    ADD CONSTRAINT voucher_pkey PRIMARY KEY (voucherid);


--
-- Name: cartitem fk2839wfard71d2etk10xmspbg; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cartitem
    ADD CONSTRAINT fk2839wfard71d2etk10xmspbg FOREIGN KEY (cartid) REFERENCES public.cart(cartid);


--
-- Name: uservoucher fk2v5w09g1g7fglutxuqp0mrct7; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.uservoucher
    ADD CONSTRAINT fk2v5w09g1g7fglutxuqp0mrct7 FOREIGN KEY (voucherid) REFERENCES public.voucher(voucherid);


--
-- Name: user_voucher fk4g7ev4k2tr48lpu3194cfirf9; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_voucher
    ADD CONSTRAINT fk4g7ev4k2tr48lpu3194cfirf9 FOREIGN KEY (voucherid) REFERENCES public.voucher(voucherid);


--
-- Name: product fk4ort9abhumpx4t2mlngljr1vi; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT fk4ort9abhumpx4t2mlngljr1vi FOREIGN KEY (categoryid) REFERENCES public.category(categoryid);


--
-- Name: cart_item fk4teld0nibbe4l2rucr2yybw2e; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_item
    ADD CONSTRAINT fk4teld0nibbe4l2rucr2yybw2e FOREIGN KEY (cartid) REFERENCES public.cart(cartid);


--
-- Name: payment fk572umv2b6nhotkm1w7yfjy1lk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT fk572umv2b6nhotkm1w7yfjy1lk FOREIGN KEY (paymentmethodid) REFERENCES public.paymentmethod(paymentmethodid);


--
-- Name: order_item fk6qdi17749hl3bd01qyvxkid49; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_item
    ADD CONSTRAINT fk6qdi17749hl3bd01qyvxkid49 FOREIGN KEY (orderid) REFERENCES public.orders(orderid);


--
-- Name: user_voucher fk7ctqjyls806mym93lcgau2244; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_voucher
    ADD CONSTRAINT fk7ctqjyls806mym93lcgau2244 FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- Name: productimage fk983sc5pqivqi17ookgoiy0alv; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productimage
    ADD CONSTRAINT fk983sc5pqivqi17ookgoiy0alv FOREIGN KEY (productid) REFERENCES public.product(productid);


--
-- Name: inventory fkagd5u3edyq4gmb6k96y6nnyhx; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT fkagd5u3edyq4gmb6k96y6nnyhx FOREIGN KEY (variantid) REFERENCES public.product_variant(variantid);


--
-- Name: inventory fkaqmgacneqwbl8peop6mkbyd0o; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT fkaqmgacneqwbl8peop6mkbyd0o FOREIGN KEY (variantid) REFERENCES public.productvariant(variantid);


--
-- Name: shipment fkawh89cw1o4gbadh9v84tufa3u; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipment
    ADD CONSTRAINT fkawh89cw1o4gbadh9v84tufa3u FOREIGN KEY (orderid) REFERENCES public.orders(orderid);


--
-- Name: product fkbjg13m30ju2y2g5icqbuycglv; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT fkbjg13m30ju2y2g5icqbuycglv FOREIGN KEY (brandid) REFERENCES public.brand(brandid);


--
-- Name: orderitem fkc0v4y3fflriwjboijhlq5xpee; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT fkc0v4y3fflriwjboijhlq5xpee FOREIGN KEY (variantid) REFERENCES public.productvariant(variantid);


--
-- Name: Cart fkcartaccount; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Cart"
    ADD CONSTRAINT fkcartaccount FOREIGN KEY ("accountId") REFERENCES public."Account"("accountId");


--
-- Name: CartItem fkcartitemcart; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CartItem"
    ADD CONSTRAINT fkcartitemcart FOREIGN KEY ("cartId") REFERENCES public."Cart"("cartId");


--
-- Name: CartItem fkcartitemvariant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CartItem"
    ADD CONSTRAINT fkcartitemvariant FOREIGN KEY ("variantId") REFERENCES public."ProductVariant"("variantId");


--
-- Name: uservoucher fkcgbwe1q5k78w5g8odu2pai59t; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.uservoucher
    ADD CONSTRAINT fkcgbwe1q5k78w5g8odu2pai59t FOREIGN KEY (accountid) REFERENCES public."Account"("accountId");


--
-- Name: notification fkdc4xic9fmcxekx3jxbnrkiut5; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification
    ADD CONSTRAINT fkdc4xic9fmcxekx3jxbnrkiut5 FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- Name: payment fkfn74p7y92ytpeih2i3b397cwf; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT fkfn74p7y92ytpeih2i3b397cwf FOREIGN KEY (orderid) REFERENCES public."order"(orderid);


--
-- Name: productvariant fkfqbuacae77ksfsdvwspuv56xu; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productvariant
    ADD CONSTRAINT fkfqbuacae77ksfsdvwspuv56xu FOREIGN KEY (productid) REFERENCES public.product(productid);


--
-- Name: review fkg69bbwjotlkw04k2hqguscgbo; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fkg69bbwjotlkw04k2hqguscgbo FOREIGN KEY (productid) REFERENCES public.product(productid);


--
-- Name: orders fkgsxftag0opb4jvmoyi570j3ww; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fkgsxftag0opb4jvmoyi570j3ww FOREIGN KEY (voucherid) REFERENCES public.voucher(voucherid);


--
-- Name: review fkh8camnwusf5nl1j2nvjevf3m5; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fkh8camnwusf5nl1j2nvjevf3m5 FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- Name: cartitem fki82xf8255wpsbrb3wx7hgqcsj; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cartitem
    ADD CONSTRAINT fki82xf8255wpsbrb3wx7hgqcsj FOREIGN KEY (variantid) REFERENCES public.productvariant(variantid);


--
-- Name: ProductImage fkimageproduct; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductImage"
    ADD CONSTRAINT fkimageproduct FOREIGN KEY ("productId") REFERENCES public."Product"("productId");


--
-- Name: payment fkimvg65ecba9y0jda1co32xipd; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT fkimvg65ecba9y0jda1co32xipd FOREIGN KEY (orderid) REFERENCES public.orders(orderid);


--
-- Name: Inventory fkinventoryvariant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT fkinventoryvariant FOREIGN KEY ("variantId") REFERENCES public."ProductVariant"("variantId");


--
-- Name: product_variant fkixiuulve6najrni9ubooor7mw; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variant
    ADD CONSTRAINT fkixiuulve6najrni9ubooor7mw FOREIGN KEY (productid) REFERENCES public.product(productid);


--
-- Name: payment fkj3elyal278di12299jal30ayg; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT fkj3elyal278di12299jal30ayg FOREIGN KEY (payment_methodid) REFERENCES public.payment_method(payment_methodid);


--
-- Name: orders fkkn83uu293f2la63mi7ytdhilv; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fkkn83uu293f2la63mi7ytdhilv FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- Name: cart fklr2clbq3m3nj0a2cuvkrpqesr; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT fklr2clbq3m3nj0a2cuvkrpqesr FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- Name: cart_item fkmqsu7im42i5gf0hje2q2ji6c4; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_item
    ADD CONSTRAINT fkmqsu7im42i5gf0hje2q2ji6c4 FOREIGN KEY (variantid) REFERENCES public.product_variant(variantid);


--
-- Name: Notification fknotifaccount; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT fknotifaccount FOREIGN KEY ("accountId") REFERENCES public."Account"("accountId");


--
-- Name: order_item fknyt4xmua35umwg8evpiw39iqk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_item
    ADD CONSTRAINT fknyt4xmua35umwg8evpiw39iqk FOREIGN KEY (variantid) REFERENCES public.product_variant(variantid);


--
-- Name: Order fkorderaccount; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT fkorderaccount FOREIGN KEY ("accountId") REFERENCES public."Account"("accountId");


--
-- Name: OrderItem fkorderitemorder; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT fkorderitemorder FOREIGN KEY ("orderId") REFERENCES public."Order"("orderId");


--
-- Name: OrderItem fkorderitemvariant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT fkorderitemvariant FOREIGN KEY ("variantId") REFERENCES public."ProductVariant"("variantId");


--
-- Name: Order fkordervoucher; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT fkordervoucher FOREIGN KEY ("voucherId") REFERENCES public."Voucher"("voucherId");


--
-- Name: Payment fkpaymentmethod; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT fkpaymentmethod FOREIGN KEY ("paymentMethodId") REFERENCES public."PaymentMethod"("paymentMethodId");


--
-- Name: Payment fkpaymentorder; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT fkpaymentorder FOREIGN KEY ("orderId") REFERENCES public."Order"("orderId");


--
-- Name: orderitem fkpkjos4kb93m3i0hooek2knpdu; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT fkpkjos4kb93m3i0hooek2knpdu FOREIGN KEY (orderid) REFERENCES public."Order"("orderId");


--
-- Name: product_image fkpndx7xbitglkk8g7dr3quhlxk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_image
    ADD CONSTRAINT fkpndx7xbitglkk8g7dr3quhlxk FOREIGN KEY (productid) REFERENCES public.product(productid);


--
-- Name: Product fkproductbrand; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Product"
    ADD CONSTRAINT fkproductbrand FOREIGN KEY ("brandId") REFERENCES public."Brand"("brandId");


--
-- Name: Product fkproductcategory; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Product"
    ADD CONSTRAINT fkproductcategory FOREIGN KEY ("categoryId") REFERENCES public."Category"("categoryId");


--
-- Name: order_item fkq7uws5g6cw0vj8v400wl1pm1b; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_item
    ADD CONSTRAINT fkq7uws5g6cw0vj8v400wl1pm1b FOREIGN KEY (orderid) REFERENCES public."order"(orderid);


--
-- Name: shipment fkqbhyc3ol89u8ga1kcnimyxtv0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipment
    ADD CONSTRAINT fkqbhyc3ol89u8ga1kcnimyxtv0 FOREIGN KEY (orderid) REFERENCES public."order"(orderid);


--
-- Name: Review fkreviewaccount; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT fkreviewaccount FOREIGN KEY ("accountId") REFERENCES public."Account"("accountId");


--
-- Name: Review fkreviewproduct; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT fkreviewproduct FOREIGN KEY ("productId") REFERENCES public."Product"("productId");


--
-- Name: order fks8bsx3hbojcdka7qdy7blo3k1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT fks8bsx3hbojcdka7qdy7blo3k1 FOREIGN KEY (voucherid) REFERENCES public.voucher(voucherid);


--
-- Name: Shipment fkshipmentorder; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shipment"
    ADD CONSTRAINT fkshipmentorder FOREIGN KEY ("orderId") REFERENCES public."Order"("orderId");


--
-- Name: UserVoucher fkuvaccount; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserVoucher"
    ADD CONSTRAINT fkuvaccount FOREIGN KEY ("accountId") REFERENCES public."Account"("accountId");


--
-- Name: UserVoucher fkuvvoucher; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserVoucher"
    ADD CONSTRAINT fkuvvoucher FOREIGN KEY ("voucherId") REFERENCES public."Voucher"("voucherId");


--
-- Name: ProductVariant fkvariantproduct; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant"
    ADD CONSTRAINT fkvariantproduct FOREIGN KEY ("productId") REFERENCES public."Product"("productId");


--
-- Name: order fkwrr7qthgnaxhboq61rm593s0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."order"
    ADD CONSTRAINT fkwrr7qthgnaxhboq61rm593s0 FOREIGN KEY (accountid) REFERENCES public.account(accountid);


--
-- PostgreSQL database dump complete
--

\unrestrict X6BafytrpujRPD4YsXTB5LLDqZXwQLkGGSPgboW3wH9Q601GOspwfGPTn1L0wpH

