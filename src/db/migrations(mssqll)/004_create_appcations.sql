CREATE TABLE factorysync.dbo.application_pdfs (
    application_id INT IDENTITY(1,1) PRIMARY KEY,

    user_id INT NOT NULL,

    pdf_url NVARCHAR(500) NOT NULL,

    status NVARCHAR(50) NOT NULL DEFAULT 'pending',

    created_at DATETIME2 DEFAULT SYSDATETIME(),
    updated_at DATETIME2 DEFAULT SYSDATETIME()
);