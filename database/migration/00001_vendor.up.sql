create Table if not exists vendor (
    id SERIAL PRIMARY KEY,
    name varchar(255) not null,
    vendor_type int not null ,
    category varchar(255) not null,
    contact_details varchar(255) not null,
    operating_location varchar(255) not null,
    rating int not null,
    current_status int not null, 
    vendor_meta jsonb null,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)