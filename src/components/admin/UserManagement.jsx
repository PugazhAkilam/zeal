import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Rating } from 'primereact/rating';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

const products = [
  {
    id: 1,
    name: 'Bamboo Watch',
    image: 'https://primefaces.org/cdn/primereact/images/product/bamboo-watch.jpg',
    price: 65,
    category: 'Accessories',
    rating: 5,
    status: 'INSTOCK',
    orders: [
      { id: '1000-0', customer: 'David James', date: '2020-09-13', amount: 65, status: 'pending' },
      { id: '1000-1', customer: 'Leon Rodrigues', date: '2020-05-14', amount: 130, status: 'delivered' },
      { id: '1000-2', customer: 'Juan Alejandro', date: '2019-01-04', amount: 65, status: 'returned' },
      { id: '1000-3', customer: 'Claire Morrow', date: '2020-09-13', amount: 195, status: 'cancelled' }
    ]
  },
  {
    id: 2,
    name: 'Black Watch',
    image: 'https://primefaces.org/cdn/primereact/images/product/black-watch.jpg',
    price: 72,
    category: 'Accessories',
    rating: 4,
    status: 'INSTOCK',
    orders: []
  },
  {
    id: 3,
    name: 'Blue Band',
    image: 'https://primefaces.org/cdn/primereact/images/product/blue-band.jpg',
    price: 79,
    category: 'Fitness',
    rating: 3,
    status: 'LOWSTOCK',
    orders: []
  }
];

const statusTemplate = (rowData) => {
  const statusColors = {
    INSTOCK: 'success',
    LOWSTOCK: 'warning',
    OUTOFSTOCK: 'danger'
  };
  return <Tag value={rowData.status} severity={statusColors[rowData.status]} />;
};

const orderStatusTemplate = (rowData) => {
  const statusColors = {
    pending: 'warning',
    delivered: 'success',
    returned: 'info',
    cancelled: 'danger'
  };
  return <Tag value={rowData.status} severity={statusColors[rowData.status]} />;
};

const imageTemplate = (rowData) => (
  <img src={rowData.image} alt={rowData.name} style={{ width: '50px' }} />
);

const ratingTemplate = (rowData) => (
  <Rating value={rowData.rating} readOnly cancel={false} />
);

const actionTemplate = () => (
  <Button icon="pi pi-search" className="p-button-rounded p-button-info p-button-sm" />
);

const RowExpansionExample = () => {
  const [expandedRows, setExpandedRows] = useState(null);

  const rowExpansionTemplate = (data) => {
    return (
      <div className="p-3">
        <h5>Orders for {data.name}</h5>
        <DataTable value={data.orders}>
          <Column field="id" header="Id" sortable />
          <Column field="customer" header="Customer" sortable />
          <Column field="date" header="Date" sortable />
          <Column field="amount" header="Amount" sortable />
          <Column body={orderStatusTemplate} header="Status" />
          <Column body={actionTemplate} style={{ width: '3rem' }} />
        </DataTable>
      </div>
    );
  };

  const expandAll = () => {
    let _expandedRows = {};
    products.forEach((p) => (_expandedRows[`${p.id}`] = true));
    setExpandedRows(_expandedRows);
  };

  const collapseAll = () => {
    setExpandedRows(null);
  };

  return (
    <div className="card">
      <div className="d-flex justify-content-end mb-2">
        <Button label="Expand All" icon="pi pi-plus" onClick={expandAll} className="p-button-text p-mr-2" />
        <Button label="Collapse All" icon="pi pi-minus" onClick={collapseAll} className="p-button-text" />
      </div>
      <DataTable
        value={products}
        expandedRows={expandedRows}
        onRowToggle={(e) => setExpandedRows(e.data)}
        rowExpansionTemplate={rowExpansionTemplate}
        dataKey="id"
      >
        <Column expander style={{ width: '3em' }} />
        <Column field="name" header="Name" sortable />
        <Column body={imageTemplate} header="Image" />
        <Column field="price" header="Price" sortable />
        <Column field="category" header="Category" sortable />
        <Column body={ratingTemplate} header="Reviews" />
        <Column body={statusTemplate} header="Status" />
      </DataTable>
    </div>
  );
};

export default RowExpansionExample;
