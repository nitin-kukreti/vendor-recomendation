create table if not exists contract(
    id SERIAL PRIMARY KEY,
    title varchar(255) not null,
    category varchar(255) not null,
    location varchar(255) not null,
    estimated_value int not null,
    priority int not null,
    expected_start_date TIMESTAMP not null,
    status int not null,
    vendor_id int null,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)