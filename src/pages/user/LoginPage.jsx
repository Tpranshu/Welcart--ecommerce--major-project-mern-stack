
import React, { useState } from 'react'
import Breadcrum from '../../components/Breadcrum'
import { Link, useNavigate } from 'react-router-dom'

const LoginPage = () => {

    let [data, setData] = useState({
        username: "",
        email: "",
        password: "",
    })

    let [errorMessage, setErrorMessage] = useState("")
    let navigate = useNavigate()

    function getInputData(e) {
        let { name, value } = e.target
        setData({ ...data, [name]: value })
        setErrorMessage("")
    }

    async function postData(e) {
        e.preventDefault()

        try {
            let response = await fetch(
                `${import.meta.env.VITE_APP_BACKEND_SERVER}/user`,
                {
                    method: "GET",
                    headers: {
                        "content-type": "application/json"
                    }
                }
            )

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`)
            }

            let result = await response.json()

            let users = Array.isArray(result)
                ? result
                : Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.record)
                        ? result.record
                        : []

            if (users.length === 0) {
                setErrorMessage("Unable to fetch users. Please check backend API.")
                console.log("Backend Response:", result)
                return
            }

            let item = users.find(x =>
                (
                    x.username?.toLowerCase() === data.username.toLowerCase() ||
                    x.email?.toLowerCase() === data.username.toLowerCase()
                ) &&
                x.password === data.password
            )

            if (item) {

                if (item.status === false) {
                    setErrorMessage("Your account is blocked due to some unauthorized activity, please contact us to resume your account")
                } else {
                    localStorage.setItem("login", true)
                    localStorage.setItem("name", item.name)
                    localStorage.setItem("userid", item.id || item._id)
                    localStorage.setItem("role", item.role)

                    if (item.role === "Buyer") {
                        navigate("/profile")
                    } else {
                        navigate("/admin")
                    }
                }

            } else {
                setErrorMessage("Username or Password is Invalid")
            }

        } catch (error) {
            console.log("Login Error:", error)
            setErrorMessage("Something went wrong. Please try again.")
        }
    }

    return (
        <>
            <Breadcrum title="Login To Your Account" />

            <div className="container">
                <div className="row">
                    <div className="col-lg-8 col-sm-10 m-auto">

                        <h5 className='btn-primary text-light text-center p-2'>
                            Login to Your Account
                        </h5>

                        <form onSubmit={postData}>

                            <div className="md-3">
                                <label>Username*</label>

                                <input
                                    type="text"
                                    name='username'
                                    value={data.username}
                                    onChange={getInputData}
                                    className={`form-control ${errorMessage ? 'border-danger' : 'border-primary'}`}
                                    placeholder='Enter Username or Email Address'
                                    required
                                />

                                {errorMessage && (
                                    <p className='text-danger text-capitalize'>
                                        {errorMessage}
                                    </p>
                                )}
                            </div>

                            <div className="md-3">
                                <label>Password*</label>

                                <input
                                    type="password"
                                    name='password'
                                    value={data.password}
                                    onChange={getInputData}
                                    className={`form-control ${errorMessage ? 'border-danger' : 'border-primary'}`}
                                    placeholder='Password'
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3 p-2">
                                <button type='submit' className='btn btn-primary w-100'>
                                    Login
                                </button>
                            </div>

                        </form>

                        <div className="mb-3 d-flex justify-content-between">
                            <Link to="#">Forget Password</Link>
                            <Link to="/signup">Doesn't Have an Account? signup</Link>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}

export default LoginPage
