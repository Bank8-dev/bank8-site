import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "category",
      label: "policy",
      link: {
        type: "doc",
        id: "api/lending/bank-8-lending",
      },
      items: [
        {
          type: "doc",
          id: "api/lending/policy-list-attributes",
          label: "`GET /v1/admin/attributes`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/policy-put-attribute",
          label: "`PUT /v1/admin/attributes`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/lending/policy-delete-attribute",
          label: "`DELETE /v1/admin/attributes`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/lending/policy-list-sets",
          label: "`GET /v1/admin/policy-sets`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/policy-mode-disable",
          label: "`POST /v1/admin/policy-sets/disable`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/policy-mode-enforce",
          label: "`POST /v1/admin/policy-sets/enforce`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/policy-mode-shadow",
          label: "`POST /v1/admin/policy-sets/shadow`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/policy-get-set",
          label: "`GET /v1/admin/policy-sets/{name}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/policy-put-set",
          label: "`PUT /v1/admin/policy-sets/{name}`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/lending/policy-delete-set",
          label: "`DELETE /v1/admin/policy-sets/{name}`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/lending/policy-test-set",
          label: "`POST /v1/admin/policy-sets/{name}/test`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/policy-list-relations",
          label: "`GET /v1/admin/relations`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/policy-put-relation",
          label: "`PUT /v1/admin/relations`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/lending/policy-delete-relation",
          label: "`DELETE /v1/admin/relations`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/lending/policy-check-relation",
          label: "`GET /v1/admin/relations/check`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "lending",
      link: {
        type: "doc",
        id: "api/lending/bank-8-lending",
      },
      items: [
        {
          type: "doc",
          id: "api/lending/create-application",
          label: "`POST /v1/applications`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/approve-application",
          label: "`POST /v1/applications/{id}/approve`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/reject-application",
          label: "`POST /v1/applications/{id}/reject`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/collections-queue",
          label: "`GET /v1/collections/queue`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/list-loan-products",
          label: "`GET /v1/loan-products`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/create-loan-product",
          label: "`POST /v1/loan-products`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/create-loan-product-version",
          label: "`POST /v1/loan-products/{id}/versions`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/list-loans",
          label: "`GET /v1/loans`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/open-loan",
          label: "`POST /v1/loans`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/preview-schedule",
          label: "`POST /v1/loans/schedule/preview`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/get-loan",
          label: "`GET /v1/loans/{id}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/get-loan-arrears",
          label: "`GET /v1/loans/{id}/arrears`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/list-collateral",
          label: "`GET /v1/loans/{id}/collateral`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/create-collateral",
          label: "`POST /v1/loans/{id}/collateral`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/get-coverage",
          label: "`GET /v1/loans/{id}/coverage`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/disburse-loan",
          label: "`POST /v1/loans/{id}/disburse`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/create-rate-change",
          label: "`POST /v1/loans/{id}/rate-changes`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/repay-loan",
          label: "`POST /v1/loans/{id}/repay`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/lending/get-loan-schedule",
          label: "`GET /v1/loans/{id}/schedule`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/write-off-loan",
          label: "`POST /v1/loans/{id}/write-off`",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "admin-ui",
      link: {
        type: "doc",
        id: "api/lending/bank-8-lending",
      },
      items: [
        {
          type: "doc",
          id: "api/lending/admin-overview",
          label: "`GET /v1/admin/overview`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/lending/get-admin-ui",
          label: "`GET /v1/admin/ui/{page}`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "handlers",
      items: [
        {
          type: "doc",
          id: "api/lending/health",
          label: "`GET /v1/health`",
          className: "api-method get",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
