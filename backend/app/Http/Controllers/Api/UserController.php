<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Role;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        $roleIds = $request->input('roles', []);
        $q = User::with('roles:id,name');

        if (!empty($roleIds)) {
            $q->whereHas('roles', fn($qq) => $qq->whereIn('roles.id', $roleIds));
        }

        return response()->json($q->get());
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required','string','max:255'],
            'email'     => ['required','email','max:255','unique:users,email'],
            'roles'     => ['required','array','min:1'],
            'roles.*'   => ['integer','exists:roles,id'],
        ]);

        var_dump($data);

        $user = new User();
        $user->full_name = $data['full_name'];
        $user->email = $data['email'];
        $user->save();

        $user->roles()->sync($data['roles']);

        return response()->json($user->load('roles:id,name'), 201);
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, $id)
    {
        $user = User::with('roles')->findOrFail($id);

        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email'     => ['sometimes', 'required', 'email', 'max:255', 'unique:users,email,' . $id],
            'roles'     => ['required', 'array', 'min:1'],
            'roles.*'   => ['integer', 'exists:roles,id'],
        ]);

        $user->full_name = $data['full_name'];
        if (array_key_exists('email', $data)) {
            $user->email = $data['email'];
        }
        $user->save();

        $user->roles()->sync($data['roles']);

        return response()->json($user->load('roles:id,name'), 200);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy($id)
    {
        //
    }
}
