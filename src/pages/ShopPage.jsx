import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import Breadcrum from "../Components/Breadcrum";
import SingleProduct from "../Components/SingleProduct";

import { getProduct } from "../Redux/ActionCreators/ProductActionCreators";
import { getMaincategory } from "../Redux/ActionCreators/MaincategoryActionCreators";
import { getSubcategory } from "../Redux/ActionCreators/SubcategoryActionCreators";
import { getBrand } from "../Redux/ActionCreators/BrandActionCreators";

const colors = [
    "Black", "White", "Blue", "Red", "Orange", "Gray",
    "Green", "Pink", "Yellow", "Purple", "Magenta", "N/A"
];

const sizes = [
    "XXXL", "XXL", "XL", "L", "M", "S", "XS", "NB",
    "26", "28", "30", "32", "34", "36", "38", "40",
    "42", "N/A"
];

const initialSelected = {
    maincategory: [],
    subcategory: [],
    brand: [],
    color: [],
    size: []
};

export default function ShopPage() {
    const [data, setData] = useState([]);
    const [selected, setSelected] = useState(initialSelected);
    const [sortFilter, setSortFilter] = useState("1");
    const [search, setSearch] = useState("");

    const MaincategoryStateData = useSelector(
        state => state.MaincategoryStateData
    );

    const SubcategoryStateData = useSelector(
        state => state.SubcategoryStateData
    );

    const BrandStateData = useSelector(
        state => state.BrandStateData
    );

    const ProductStateData = useSelector(
        state => state.ProductStateData
    );

    const dispatch = useDispatch();

    // Fetch data when the page loads
    useEffect(() => {
        dispatch(getMaincategory());
        dispatch(getSubcategory());
        dispatch(getBrand());
        dispatch(getProduct());
    }, [dispatch]);

    // Safely handle Redux state
    const products = Array.isArray(ProductStateData)
        ? ProductStateData
        : [];

    const maincategories = Array.isArray(MaincategoryStateData)
        ? MaincategoryStateData
        : [];

    const subcategories = Array.isArray(SubcategoryStateData)
        ? SubcategoryStateData
        : [];

    const brands = Array.isArray(BrandStateData)
        ? BrandStateData
        : [];

    // Toggle a selected filter
    function getSelected(key, value) {
        setSelected(previous => {
            const currentValues = previous[key];

            const updatedValues = currentValues.includes(value)
                ? currentValues.filter(item => item !== value)
                : [...currentValues, value];

            return {
                ...previous,
                [key]: updatedValues
            };
        });
    }

    // Sort products without mutating the original array
    function applySortFilter(sort, productList) {
        const sortedData = [...productList];

        if (sort === "1") {
            // Latest: descending ID
            sortedData.sort((a, b) =>
                String(b.id ?? "").localeCompare(
                    String(a.id ?? ""),
                    undefined,
                    { numeric: true }
                )
            );
        } else if (sort === "2") {
            // Price: high to low
            sortedData.sort(
                (a, b) =>
                    Number(b.finalPrice || 0) -
                    Number(a.finalPrice || 0)
            );
        } else if (sort === "3") {
            // Price: low to high
            sortedData.sort(
                (a, b) =>
                    Number(a.finalPrice || 0) -
                    Number(b.finalPrice || 0)
            );
        } else if (sort === "4") {
            // Highest discount first
            sortedData.sort(
                (a, b) =>
                    Number(b.discount || 0) -
                    Number(a.discount || 0)
            );
        }

        setData(sortedData);
    }

    // Apply category, brand, color, size and search filters
    function applySelectFilter(
        selectedFilters = selected,
        sort = sortFilter,
        query = search
    ) {
        const searchQuery = query.trim().toLowerCase();

        const filteredData = products.filter(item => {
            if (!item.status) {
                return false;
            }

            const maincategoryMatch =
                selectedFilters.maincategory.length === 0 ||
                selectedFilters.maincategory.includes(item.maincategory);

            const subcategoryMatch =
                selectedFilters.subcategory.length === 0 ||
                selectedFilters.subcategory.includes(item.subcategory);

            const brandMatch =
                selectedFilters.brand.length === 0 ||
                selectedFilters.brand.includes(item.brand);

            // Support both string and array values
            const productColors = Array.isArray(item.color)
                ? item.color
                : typeof item.color === "string"
                    ? [item.color]
                    : [];

            const productSizes = Array.isArray(item.size)
                ? item.size
                : typeof item.size === "string"
                    ? [item.size]
                    : [];

            const colorMatch =
                selectedFilters.color.length === 0 ||
                selectedFilters.color.some(color =>
                    productColors.includes(color)
                );

            const sizeMatch =
                selectedFilters.size.length === 0 ||
                selectedFilters.size.some(size =>
                    productSizes.includes(size)
                );

            // Search across name, category, brand and description
            const searchMatch =
                searchQuery === "" ||
                [
                    item.name,
                    item.maincategory,
                    item.subcategory,
                    item.brand,
                    item.description
                ].some(value =>
                    String(value ?? "")
                        .toLowerCase()
                        .includes(searchQuery)
                );

            return (
                maincategoryMatch &&
                subcategoryMatch &&
                brandMatch &&
                colorMatch &&
                sizeMatch &&
                searchMatch
            );
        });

        // Important: call sorting, NOT applySelectFilter again
        applySortFilter(sort, filteredData);
    }

    // Reapply filters when products or filter selections change
    useEffect(() => {
        applySelectFilter(selected, sortFilter, search);
    }, [ProductStateData, selected, sortFilter, search]);

    // Submit search form
    function handleSearchSubmit(event) {
        event.preventDefault();
        applySelectFilter(selected, sortFilter, search);
    }

    // Render a reusable filter list
    function renderFilterList(title, key, items) {
        return (
            <ul className="list-group mb-3" key={key}>
                <li className="list-group-item active">
                    {title}
                </li>

                {items.map((item, index) => {
                    const value =
                        typeof item === "string" ? item : item.name;

                    if (
                        typeof item !== "string" &&
                        !item.status
                    ) {
                        return null;
                    }

                    const isSelected =
                        selected[key].includes(value);

                    return (
                        <li
                            className="list-group-item"
                            key={`${key}-${value}-${index}`}
                            onClick={() => getSelected(key, value)}
                            style={{ cursor: "pointer" }}
                        >
                            {value}

                            {isSelected && (
                                <i className="bi bi-check float-end" />
                            )}
                        </li>
                    );
                })}
            </ul>
        );
    }

    return (
        <>
            <Breadcrum title="Shop" />

            <div className="container-fluid">
                <div className="row">
                    {/* Sidebar filters */}
                    <div className="col-md-3">
                        {renderFilterList(
                            "Maincategory",
                            "maincategory",
                            maincategories
                        )}

                        {renderFilterList(
                            "Subcategory",
                            "subcategory",
                            subcategories
                        )}

                        {renderFilterList(
                            "Brand",
                            "brand",
                            brands
                        )}

                        {renderFilterList(
                            "Colors",
                            "color",
                            colors
                        )}

                        {renderFilterList(
                            "Sizes",
                            "size",
                            sizes
                        )}

                        <button
                            type="button"
                            className="btn btn-outline-primary w-100 mb-3"
                            onClick={() => {
                                setSelected({
                                    maincategory: [],
                                    subcategory: [],
                                    brand: [],
                                    color: [],
                                    size: []
                                });
                                setSearch("");
                                setSortFilter("1");
                            }}
                        >
                            Clear All Filters
                        </button>
                    </div>

                    {/* Products section */}
                    <div className="col-md-9">
                        <div className="row">
                            {/* Search */}
                            <div className="col-md-9 mb-3">
                                <form onSubmit={handleSearchSubmit}>
                                    <div className="btn-group w-100">
                                        <input
                                            type="search"
                                            name="search"
                                            value={search}
                                            onChange={event =>
                                                setSearch(event.target.value)
                                            }
                                            placeholder="Search products by name, category, brand etc."
                                            className="form-control border-primary"
                                        />

                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                        >
                                            Search
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Sorting */}
                            <div className="col-md-3 mb-3">
                                <select
                                    name="sort"
                                    value={sortFilter}
                                    onChange={event =>
                                        setSortFilter(event.target.value)
                                    }
                                    className="form-select border-primary"
                                >
                                    <option value="1">Latest</option>
                                    <option value="2">
                                        Price: High To Low
                                    </option>
                                    <option value="3">
                                        Price: Low To High
                                    </option>
                                    <option value="4">Discount</option>
                                </select>
                            </div>
                        </div>

                        {/* Product count */}
                        <p className="mb-3">
                            Showing {data.length} products
                        </p>

                        {/* Product grid */}
                        <div className="container-fluid service pb-6">
                            <div className="container">
                                <div className="row g-4">
                                    {data.length > 0 ? (
                                        data.map(item => (
                                            <div
                                                key={item.id}
                                                className="col-md-4 col-sm-6"
                                            >
                                                <SingleProduct item={item} />
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-12 text-center py-5">
                                            <h5>No products found</h5>
                                            <p>
                                                Try changing your search or
                                                filters.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}